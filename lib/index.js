require('colors')
const { spawnList, showError, showWarning } = require('@s-ui/helpers/cli')
const { getRenamedFilesFromGitStatus } = require('./utils/git')
const {
  getImportFromRenamedCommand,
  getImportInRenamedCommand
} = require('./utils/commands')

class NoRenamedFilesError extends Error {}

const getRenamedFiles = async () => {
  const renamed = await getRenamedFilesFromGitStatus()
  if (renamed.length === 0) {
    throw new NoRenamedFilesError(
      'No renamed files are staged. Stage your renames with git mv first.'
    )
  }
  return renamed
}

const refactorImportsFromRenamed = renamedFiles => async filesToRefactor => {
  const commands = renamedFiles.map(({ from, to }) =>
    getImportFromRenamedCommand(filesToRefactor)(from, to)
  )
  console.log(
    `\nRefactoring all imports pointing to ${commands.length} renamed files:`
      .cyan
  )
  return spawnList(commands, {}, 15)
}

const refactorImportsInRenamed = renamedFiles => async () => {
  const commands = renamedFiles.map(({ from, to }) =>
    getImportInRenamedCommand(to)(from, to)
  )
  console.log(`\nRefactoring imports in ${commands.length} renamed files:`.cyan)
  return spawnList(commands, {}, 15)
}

exports.refactorImportsFromRenamedWithGitStatus = async filesToRefactor => {
  const renamed = await getRenamedFiles()
  return refactorImportsFromRenamed(renamed)(filesToRefactor)
}

exports.refactorImportsInRenamedWithGitStatus = async () => {
  const renamed = await getRenamedFiles()
  return refactorImportsInRenamed(renamed)()
}

exports.refactorImportsWithGitStatus = async filesToRefactor => {
  const renamed = await getRenamedFiles()
  const commandFuncs = [
    () => refactorImportsInRenamed(renamed)(),
    () => refactorImportsFromRenamed(renamed)(filesToRefactor)
  ]

  return commandFuncs.reduce(
    (promise, func) => promise.then(func),
    Promise.resolve()
  )
}

exports.handleCliError = error => {
  if (error instanceof NoRenamedFilesError) {
    showWarning(error.message)
    process.exit(1)
  }
  showError(error)
}
