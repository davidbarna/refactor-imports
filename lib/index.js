require('colors')
const { spawnList } = require('@s-ui/helpers/cli')
const { getRenamedFilesFromGitStatus, getFilesHashes } = require('./utils/git')
const {
  getImportFromRenamedCommand,
  getImportInRenamedCommand
} = require('./utils/commands')

const countChangedFiles = (before, after) =>
  [...after.keys()].filter(file => after.get(file) !== before.get(file)).length

const withChangedFilesSummary = run => async (...args) => {
  const before = await getFilesHashes()
  await run(...args)
  const changed = countChangedFiles(before, await getFilesHashes())
  console.log(
    `\nRefactored imports in ${changed} ${changed === 1 ? 'file' : 'files'}`
      .green
  )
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

const refactorImportsFromRenamedWithGitStatus = async filesToRefactor => {
  const renamed = await getRenamedFilesFromGitStatus()
  return refactorImportsFromRenamed(renamed)(filesToRefactor)
}

const refactorImportsInRenamedWithGitStatus = async () => {
  const renamed = await getRenamedFilesFromGitStatus()
  return refactorImportsInRenamed(renamed)()
}

const refactorImportsWithGitStatus = async filesToRefactor => {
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

exports.refactorImportsFromRenamedWithGitStatus = withChangedFilesSummary(
  refactorImportsFromRenamedWithGitStatus
)
exports.refactorImportsInRenamedWithGitStatus = withChangedFilesSummary(
  refactorImportsInRenamedWithGitStatus
)
exports.refactorImportsWithGitStatus = withChangedFilesSummary(
  refactorImportsWithGitStatus
)
