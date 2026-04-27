/* eslint-disable no-underscore-dangle */
import 'regenerator-runtime/runtime'
import loadableReady from './loadableReady'
import { LOADABLE_SHARED } from './shared'

beforeEach(() => {
  document.body.innerHTML = ''
  delete window.__LOADABLE_LOADED_CHUNKS__
  LOADABLE_SHARED.initialChunks = {}
})

function setupRequiredChunks(requiredChunks, namedChunks = []) {
  const id = '__LOADABLE_REQUIRED_CHUNKS__'
  const script = document.createElement('script')
  script.id = id
  script.type = 'application/json'
  script.textContent = JSON.stringify(requiredChunks)
  document.body.appendChild(script)

  const extScript = document.createElement('script')
  extScript.id = `${id}_ext`
  extScript.type = 'application/json'
  extScript.textContent = JSON.stringify({ namedChunks })
  document.body.appendChild(extScript)
}

describe('loadableReady', () => {
  it('should resolve when all string chunks are loaded', async () => {
    setupRequiredChunks(['letters-A'])
    window.__LOADABLE_LOADED_CHUNKS__ = [[['letters-A'], []]]

    const done = jest.fn()
    await loadableReady(done)
    expect(done).toHaveBeenCalled()
  })

  it('should resolve when required chunks are numeric and loaded chunks are numeric', async () => {
    setupRequiredChunks([1, 2])
    window.__LOADABLE_LOADED_CHUNKS__ = [[[1, 2], []]]

    const done = jest.fn()
    await loadableReady(done)
    expect(done).toHaveBeenCalled()
  })

  it('should resolve when required chunks are string but loaded chunks are numeric', async () => {
    setupRequiredChunks(['1', '2'])
    window.__LOADABLE_LOADED_CHUNKS__ = [[[1, 2], []]]

    const done = jest.fn()
    await loadableReady(done)
    expect(done).toHaveBeenCalled()
  })

  it('should resolve when required chunks are numeric but loaded chunks are string', async () => {
    setupRequiredChunks([1, 2])
    window.__LOADABLE_LOADED_CHUNKS__ = [[['1', '2'], []]]

    const done = jest.fn()
    await loadableReady(done)
    expect(done).toHaveBeenCalled()
  })
})
