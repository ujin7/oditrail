export const isDev = import.meta.env.DEV

export const logger = {
  debug: (...args) => {
    if (isDev) console.log(...args)
  },
  warn: (...args) => {
    if (isDev) console.warn(...args)
  },
}
