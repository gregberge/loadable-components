import { getConfig } from './config'

/**
 * Resolves a lifecycle hook for a loadable instance.
 * A per-instance option takes precedence over the global one set via `setConfig`.
 */
const resolveHook = (options, name) => options[name] || getConfig()[name]

export const resolveOnError = options => resolveHook(options, 'onError')

export const resolveOnLoad = options => resolveHook(options, 'onLoad')
