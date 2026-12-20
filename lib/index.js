require('colors')
const { spawnList } = require('@s-ui/helpers/cli')
const { getRenamedFilesFromGitStatus } = require('./utils/git')
const {
  getImportFromRenamedCommand,
  getImportInRenamedCommand
} = require('./utils/commands')

const runCommands = async (
  commands,
  { quiet = false } = {},
  { title, summary }
) => {
  if (quiet) {
    await spawnList(commands, { renderer: 'silent' }, 15)
    return console.log(summary.cyan)
  }
  console.log(title.cyan)
  return spawnList(commands, {}, 15)
}

const refactorImportsFromRenamed = renamedFiles => async (
  filesToRefactor,
  options
) => {
  const commands = renamedFiles.map(({ from, to }) =>
    getImportFromRenamedCommand(filesToRefactor)(from, to)
  )
  return runCommands(commands, options, {
    title: `\nRefactoring all imports pointing to ${commands.length} renamed files:`,
    summary: `Refactored imports pointing to ${commands.length} renamed files.`
  })
}

const refactorImportsInRenamed = renamedFiles => async options => {
  const commands = renamedFiles.map(({ from, to }) =>
    getImportInRenamedCommand(to)(from, to)
  )
  return runCommands(commands, options, {
    title: `\nRefactoring imports in ${commands.length} renamed files:`,
    summary: `Refactored imports in ${commands.length} renamed files.`
  })
}

exports.refactorImportsFromRenamedWithGitStatus = async (
  filesToRefactor,
  options
) => {
  const renamed = await getRenamedFilesFromGitStatus()
  return refactorImportsFromRenamed(renamed)(filesToRefactor, options)
}

exports.refactorImportsInRenamedWithGitStatus = async options => {
  const renamed = await getRenamedFilesFromGitStatus()
  return refactorImportsInRenamed(renamed)(options)
}

exports.refactorImportsWithGitStatus = async (filesToRefactor, options) => {
  const renamed = await getRenamedFilesFromGitStatus()
  const commandFuncs = [
    () => refactorImportsInRenamed(renamed)(options),
    () => refactorImportsFromRenamed(renamed)(filesToRefactor, options)
  ]

  return commandFuncs.reduce(
    (promise, func) => promise.then(func),
    Promise.resolve()
  )
}
