require('colors')
const { spawnList } = require('@s-ui/helpers/cli')
const { getRenamedFilesFromGitStatus } = require('./utils/git')
const {
  getImportFromRenamedCommand,
  getImportInRenamedCommand
} = require('./utils/commands')

const getListrOptions = ({ quiet } = {}) => ({
  renderer: quiet ? 'silent' : 'default'
})

const refactorImportsFromRenamed = (renamedFiles, options) => async (
  filesToRefactor
) => {
  const commands = renamedFiles.map(({ from, to }) =>
    getImportFromRenamedCommand(filesToRefactor)(from, to)
  )
  console.log(
    `\nRefactoring all imports pointing to ${commands.length} renamed files:`
      .cyan
  )
  return spawnList(commands, getListrOptions(options), 15)
}

const refactorImportsInRenamed = (renamedFiles, options) => async () => {
  const commands = renamedFiles.map(({ from, to }) =>
    getImportInRenamedCommand(to)(from, to)
  )
  console.log(`\nRefactoring imports in ${commands.length} renamed files:`.cyan)
  return spawnList(commands, getListrOptions(options), 15)
}

exports.refactorImportsFromRenamedWithGitStatus = async (
  filesToRefactor,
  options
) => {
  const renamed = await getRenamedFilesFromGitStatus()
  return refactorImportsFromRenamed(renamed, options)(filesToRefactor)
}

exports.refactorImportsInRenamedWithGitStatus = async options => {
  const renamed = await getRenamedFilesFromGitStatus()
  return refactorImportsInRenamed(renamed, options)()
}

exports.refactorImportsWithGitStatus = async (filesToRefactor, options) => {
  const renamed = await getRenamedFilesFromGitStatus()
  const commandFuncs = [
    () => refactorImportsInRenamed(renamed, options)(),
    () => refactorImportsFromRenamed(renamed, options)(filesToRefactor)
  ]

  return commandFuncs.reduce(
    (promise, func) => promise.then(func),
    Promise.resolve()
  )
}
