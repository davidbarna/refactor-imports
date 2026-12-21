const ANSI_COLOR_CODE = /\x1b\[[\d;]*m/g

const isColorDisabled = () =>
  process.argv.includes('--no-color') ||
  Boolean(process.env.NO_COLOR)

const stripColorsFromConsole = () =>
  ['log', 'info', 'warn', 'error', 'debug'].forEach(method => {
    const print = console[method]
    console[method] = (...args) =>
      print(
        ...args.map(arg =>
          typeof arg === 'string' ? arg.replace(ANSI_COLOR_CODE, '') : arg
        )
      )
  })

exports.disableColorsIfRequested = () => {
  if (isColorDisabled()) stripColorsFromConsole()
}
