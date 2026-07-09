const config = {
  onError: null,
  onLoad: null,
}

/**
 * Returns the shared global configuration.
 */
export const getConfig = () => config

/**
 * Merges the given values into the shared global configuration.
 * Used to register defaults that apply to every loadable component,
 * e.g. a global `onError` or `onLoad` handler.
 */
export const setConfig = nextConfig => {
  Object.assign(config, nextConfig)
}
