require('colors')
const { spawnList } = require('@s-ui/helpers/cli')
const { getRenamedFilesFromGitStatus } = require('./utils/git')
const { getImportInRenamedChanges } = require('./utils/dry-run')
const {
  getImportFromRenamedCommand,
  getImportInRenamedCommand
} = require('./utils/commands')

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

const printImportInRenamedChanges = renamedFiles => {
  console.log(
    `\nImports that would change in ${renamedFiles.length} renamed files (dry run, nothing will be written):`
      .cyan
  )
  let changedImports = 0
  let changedFiles = 0
  renamedFiles.forEach(({ from, to }) => {
    let changes
    try {
      changes = getImportInRenamedChanges(from, to)
    } catch (error) {
      console.error(`${to}: ${error.message}`)
      return
    }
    if (changes.length === 0) return
    changedFiles++
    changedImports += changes.length
    console.log(
      `${to}\n` +
        changes.map(change => `  '${change.from}' -> '${change.to}'`).join('\n')
    )
  })
  console.log(
    `\n${changedImports} imports in ${changedFiles} files would change.`.cyan
  )
}

const refactorImportsInRenamed = renamedFiles => async ({
  dryRun = false
} = {}) => {
  if (dryRun) return printImportInRenamedChanges(renamedFiles)

  const commands = renamedFiles.map(({ from, to }) =>
    getImportInRenamedCommand(to)(from, to)
  )
  console.log(`\nRefactoring imports in ${commands.length} renamed files:`.cyan)
  return spawnList(commands, {}, 15)
}

exports.refactorImportsFromRenamedWithGitStatus = async filesToRefactor => {
  const renamed = await getRenamedFilesFromGitStatus()
  return refactorImportsFromRenamed(renamed)(filesToRefactor)
}

exports.refactorImportsInRenamedWithGitStatus = async options => {
  const renamed = await getRenamedFilesFromGitStatus()
  return refactorImportsInRenamed(renamed)(options)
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
