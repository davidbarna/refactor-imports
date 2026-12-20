require('colors')
const { spawnList } = require('@s-ui/helpers/cli')
const { getRenamedFilesFromGitStatus } = require('./utils/git')
const {
  getImportFromRenamedCommand,
  getImportInRenamedCommand
} = require('./utils/commands')

const getRenamedFiles = async () => {
  const renamed = await getRenamedFilesFromGitStatus()
  if (renamed.length === 0) {
    console.log(
      'No renamed files are staged. Stage your renames with git mv first.'
        .yellow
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
  if (renamed.length === 0) return false
  await refactorImportsFromRenamed(renamed)(filesToRefactor)
  return true
}

exports.refactorImportsInRenamedWithGitStatus = async () => {
  const renamed = await getRenamedFiles()
  if (renamed.length === 0) return false
  await refactorImportsInRenamed(renamed)()
  return true
}

exports.refactorImportsWithGitStatus = async filesToRefactor => {
  const renamed = await getRenamedFiles()
  if (renamed.length === 0) return false
  const commandFuncs = [
    () => refactorImportsInRenamed(renamed)(),
    () => refactorImportsFromRenamed(renamed)(filesToRefactor)
  ]

  await commandFuncs.reduce(
    (promise, func) => promise.then(func),
    Promise.resolve()
  )
  return true
}
