require('colors')
const { spawnList } = require('@s-ui/helpers/cli')
const { getRenamedFilesFromGitStatus } = require('./utils/git')
const {
  getImportFromRenamedCommand,
  getImportInRenamedCommand
} = require('./utils/commands')

const spawnQuietly = commands => spawnList(commands, { renderer: 'silent' }, 15)

const refactorImportsFromRenamed = renamedFiles => async (
  filesToRefactor,
  { quiet = false } = {}
) => {
  const commands = renamedFiles.map(({ from, to }) =>
    getImportFromRenamedCommand(filesToRefactor)(from, to)
  )
  if (quiet) {
    await spawnQuietly(commands)
    console.log(
      `Refactored imports pointing to ${commands.length} renamed files.`.green
    )
    return
  }
  console.log(
    `\nRefactoring all imports pointing to ${commands.length} renamed files:`
      .cyan
  )
  return spawnList(commands, {}, 15)
}

const refactorImportsInRenamed = renamedFiles => async (
  { quiet = false } = {}
) => {
  const commands = renamedFiles.map(({ from, to }) =>
    getImportInRenamedCommand(to)(from, to)
  )
  if (quiet) {
    await spawnQuietly(commands)
    console.log(`Refactored imports in ${commands.length} renamed files.`.green)
    return
  }
  console.log(`\nRefactoring imports in ${commands.length} renamed files:`.cyan)
  return spawnList(commands, {}, 15)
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
