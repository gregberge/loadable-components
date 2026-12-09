/* eslint-disable import/no-extraneous-dependencies */
import { createRequire } from 'module'
import { transformSync } from '@babel/core'
import plugin from '.'

const testPlugin = (code, options, transformFunc = transformSync) => {
  const result = transformFunc(code, {
    plugins: [[plugin, options]],
    configFile: false,
  })

  return result.code
}

describe('plugin', () => {
  describe('simple import', () => {
    it('should work with template literal', () => {
      const result = testPlugin(`
        import loadable from '@loadable/component'
        loadable(() => import(\`./ModA\`))
      `)

      expect(result).toMatchSnapshot()
    })
    it('should work with lazy if imported', () => {
      const result = testPlugin(`
        import { lazy } from '@loadable/component'
        lazy(() => import(\`./ModA\`))
      `)

      expect(result).toMatchSnapshot()
    })
    it('should not work with lazy if not imported', () => {
      const result = testPlugin(`
        import React, { lazy } from 'react'
        lazy(() => import(\`./ModA\`))
      `)

      expect(result).toMatchInlineSnapshot(`
        "import React, { lazy } from 'react';
        lazy(() => import(\`./ModA\`));"
      `)
    })
    it('should work with renamed specifier by default', () => {
      const result = testPlugin(`
        import renamedLoadable from '@loadable/component'
        renamedLoadable(() => import(\`./ModA\`))
      `)

      expect(result).toMatchSnapshot()
    })
    it('should work with renamed lazy specifier', () => {
      const result = testPlugin(`
        import { lazy as renamedLazy } from '@loadable/component'
        renamedLazy(() => import(\`./ModA\`))
      `)

      expect(result).toMatchSnapshot()
    })
    it('should work with + concatenation', () => {
      const result = testPlugin(`
        import loadable from '@loadable/component'
        loadable(() => import('./Mod' + 'A'))
      `)

      expect(result).toMatchSnapshot()
    })

    it('should work with * in name', () => {
      const result = testPlugin(`
        import loadable from '@loadable/component'
        loadable(() => import(\`./foo*\`))
      `)

      expect(result).toMatchSnapshot()
    })

    it('should transform path into "chunk-friendly" name', () => {
      const result = testPlugin(`
        import loadable from '@loadable/component'
        loadable(() => import('../foo/bar'))
      `)

      expect(result).toMatchSnapshot()
    })

    describe('with "webpackChunkName" comment', () => {
      it('should use it', () => {
        const result = testPlugin(`
          import loadable from '@loadable/component'
          loadable(() => import(/* webpackChunkName: "ChunkA" */ './ModA'))
        `)

        expect(result).toMatchSnapshot()
      })

      it('should use it even if comment is separated by ","', () => {
        const result = testPlugin(`
          import loadable from '@loadable/component'
          loadable(() => import(/* webpackPrefetch: true, webpackChunkName: "ChunkA" */ './ModA'))
        `)

        expect(result).toMatchSnapshot()
      })
    })

    describe('without "webpackChunkName" comment', () => {
      it('should add it', () => {
        const result = testPlugin(`
          import loadable from '@loadable/component'
          loadable(() => import('./ModA'))
        `)

        expect(result).toMatchSnapshot()
      })
    })

    describe('in a complex promise', () => {
      it('should work', () => {
        const result = testPlugin(`
          import loadable from '@loadable/component'
          loadable(() => timeout(import('./ModA'), 2000))
        `)

        expect(result).toMatchSnapshot()
      })
    })
  })

  describe('aggressive import', () => {
    it('should work with destructuration', () => {
      const result = testPlugin(`
        import loadable from '@loadable/component'
        loadable(({ foo }) => import(/* webpackChunkName: "Pages" */ \`./\${foo}\`))
      `)
      expect(result).toMatchSnapshot()
    })

    describe('with "webpackChunkName"', () => {
      it('should replace it', () => {
        const result = testPlugin(`
          import loadable from '@loadable/component'
          loadable(props => import(/* webpackChunkName: "Pages" */ \`./\${props.foo}\`))
        `)

        expect(result).toMatchSnapshot()
      })

      it('should keep it', () => {
        const result = testPlugin(`
          import loadable from '@loadable/component'
          loadable(props => import(/* webpackChunkName: "pages/[request]" */ \`./pages/\${props.path}\`))
        `)

        expect(result).toMatchSnapshot()
        expect(result).toEqual(
          expect.stringContaining('return "pages/" + props.path.replace'),
        )
        expect(result).toEqual(
          expect.stringContaining('/* webpackChunkName: "pages/[request]"'),
        )
      })
    })

    describe('without "webpackChunkName"', () => {
      it('should support simple request', () => {
        const result = testPlugin(`
          import loadable from '@loadable/component'
          loadable(props => import(\`./\${props.foo}\`))
        `)

        expect(result).toMatchSnapshot()
      })

      it('should support complex request', () => {
        const result = testPlugin(`
          import loadable from '@loadable/component'
          loadable(props => import(\`./dir/\${props.foo}/test\`))
        `)

        expect(result).toMatchSnapshot()
      })

      it('should support destructuring', () => {
        const result = testPlugin(`
          import loadable from '@loadable/component'
          loadable(({ foo }) => import(\`./dir/\${foo}/test\`))
        `)

        expect(result).toMatchSnapshot()
      })
    })
  })

  describe('loadable.lib', () => {
    it('should be transpiled too', () => {
      const result = testPlugin(`
        import loadable from '@loadable/component'
        loadable.lib(() => import('moment'))
      `)

      expect(result).toMatchSnapshot()
    })
  })

  describe('custom signatures', () => {
    it('(default) should support old named import', () => {
      const result = testPlugin(`
        import loadable from './loadable-utils'
        loadable(() => import(\`./ModA\`))
      `)
      expect(result).toMatchSnapshot()
    });
    it('should match simple default import', () => {
      const result = testPlugin(`
        import loadable from '@loadable/component'
        loadable(() => import(\`./ModA\`))
      `, { signatures: [{ name: 'default', from: '@loadable/component' }]})
      expect(result).toMatchSnapshot()
    })
    it('should match renamed default import', () => {
      const result = testPlugin(`
        import renamedLoadable from '@loadable/component'
        renamedLoadable(() => import(\`./ModA\`))
      `, { signatures: [{ name: 'default', from: '@loadable/component' }]})
      expect(result).toMatchSnapshot()
    })
    it('should match custom default signature', () => {
      const result = testPlugin(`
        import myLoadable from 'myLoadablePackage'
        myLoadable(() => import(\`./ModA\`))
      `, { signatures: [{ name: 'default', from: 'myLoadablePackage' }]})
      expect(result).toMatchSnapshot()
    })
    it('should match custom named signature', () => {
      const result = testPlugin(`
        import { myLoadable } from 'myLoadablePackage'
        myLoadable(() => import(\`./ModA\`))
      `, { signatures: [{ name: 'myLoadable', from: 'myLoadablePackage' }]})
      expect(result).toMatchSnapshot()
    })
    it('named signature should not match default import', () => {
      const result = testPlugin(`
        import myLoadable from 'myLoadablePackage'
        myLoadable(() => import(\`./ModA\`))
      `, { signatures: [{ name: 'myLoadable', from: 'myLoadablePackage' }]})
      expect(result).toMatchSnapshot()
    })
    it('should not match on undeclared specifiers', () => {
      const result = testPlugin(`
        import myLoadable from 'myLoadablePackage'
        myLoadable(() => import(\`./ModA\`))
      `)
      expect(result).toMatchSnapshot()
    })
  })

  describe('Magic comment', () => {
    it('should transpile shortand properties', () => {
      const result = testPlugin(`
        const obj = {
          /* #__LOADABLE__ */
          load() {
            return import('moment')
          }
        }
      `)

      expect(result).toMatchSnapshot()
    })

    it('should transpile arrow functions', () => {
      const result = testPlugin(`
        const load = /* #__LOADABLE__ */ () => import('moment')
      `)

      expect(result).toMatchSnapshot()
    })

    it('should transpile function expression', () => {
      const result = testPlugin(`
        const load = /* #__LOADABLE__ */ function () {
          return import('moment')
        }
      `)
      expect(result).toMatchSnapshot()
    })

    it('should remove only needed comments', () => {
      const result = testPlugin(`
        const load = /* #__LOADABLE__ */ /* IMPORTANT! */ () => import('moment')
      `)

      expect(result).toMatchSnapshot()
    })
  })
})

describe('Babel 8', () => {
  // Jest 24 cannot load ESM, so let Node load Babel 8 directly.
  const { transformSync: transformSyncV8 } = createRequire(__filename)(
    '@babel/core-v8',
  )
  const testBabel8Plugin = code => testPlugin(code, undefined, transformSyncV8)

  it('should preserve import options and webpack comments for SSR', () => {
    const result = testBabel8Plugin(`
      loadable(() => import(
        /* webpackPrefetch: true, webpackChunkName: "ModA" */
        './ModA.json',
        { with: { type: 'json' } }
      ))
    `)

    expect(result).toMatchSnapshot()
  })

  it('should transform tagged loaders while preserving unrelated comments', () => {
    const result = testBabel8Plugin(`
      const load = /* #__LOADABLE__ */ /* keep me */ () => import('./ModA')
    `)

    expect(result).toMatchSnapshot()
  })
})
