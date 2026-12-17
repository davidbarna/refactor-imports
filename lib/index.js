require('colors')
const { spawnList } = require('@s-ui/helpers/cli')
const { getRenamedFilesFromGitStatus } = require('./utils/git')
const {
  getImportFromRenamedCommand,
  getImportInRenamedCommand
} = require('./utils/commands')
const { isEnabled, REFACTOR_IMPORTS_PROGRESS_SUMMARY } = require('./flags')

const summary = (count, what) => {
  if (isEnabled(REFACTOR_IMPORTS_PROGRESS_SUMMARY)) {
    console.log(`Done: ${count} ${what}.`.green)
  }
}

const refactorImportsFromRenamed = renamedFiles => async filesToRefactor => {
  const commands = renamedFiles.map(({ from, to }) =>
    getImportFromRenamedCommand(filesToRefactor)(from, to)
  )
  console.log(
    `\nRefactoring all imports pointing to ${commands.length} renamed files:`
      .cyan
  )
  await spawnList(commands, {}, 15)
  summary(commands.length, 'renamed files referenced')
}

const refactorImportsInRenamed = renamedFiles => async () => {
  const commands = renamedFiles.map(({ from, to }) =>
    getImportInRenamedCommand(to)(from, to)
  )
  console.log(`\nRefactoring imports in ${commands.length} renamed files:`.cyan)
  await spawnList(commands, {}, 15)
  summary(commands.length, 'renamed files updated')
}

exports.refactorImportsFromRenamedWithGitStatus = async filesToRefactor => {
  const renamed = await getRenamedFilesFromGitStatus()
  return refactorImportsFromRenamed(renamed)(filesToRefactor)
}

exports.refactorImportsInRenamedWithGitStatus = async () => {
  const renamed = await getRenamedFilesFromGitStatus()
  return refactorImportsInRenamed(renamed)()
}

exports.refactorImportsWithGitStatus = async filesToRefactor => {
  const renamed = await getRenamedFilesFromGitStatus()
  const commandFuncs = [
    () => refactorImportsInRenamed(renamed)(),
    () => refactorImportsFromRenamed(renamed)(filesToRefactor)
  ]

  return commandFuncs.reduce(
    (promise, func) => promise.then(func),
    Promise.resolve()
  )
}
