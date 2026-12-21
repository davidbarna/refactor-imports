const pkg = require('../../package.json')

exports.withVersionHeader = program => {
  const helpInformation = program.helpInformation.bind(program)
  program.helpInformation = () =>
    `refactor-imports ${pkg.version}\n${helpInformation()}`
  return program
}
