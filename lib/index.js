require('colors')
const { spawnList } = require('@s-ui/helpers/cli')
const { getRenamedFilesFromGitStatus } = require('./utils/git')
const {
  getImportFromRenamedCommand,
  getImportInRenamedCommand
} = require('./utils/commands')
const { runWithReport, mergeReports } = require('./utils/summary')

const refactorImportsFromRenamed = renamedFiles => async filesToRefactor =>
  runWithReport(async reportPath => {
    const commands = renamedFiles.map(({ from, to }) =>
      getImportFromRenamedCommand(filesToRefactor, reportPath)(from, to)
    )
    console.log(
      `\nRefactoring all imports pointing to ${commands.length} renamed files:`
        .cyan
    )
    await spawnList(commands, {}, 15)
  })

const refactorImportsInRenamed = renamedFiles => async () =>
  runWithReport(async reportPath => {
    const commands = renamedFiles.map(({ from, to }) =>
      getImportInRenamedCommand(to, reportPath)(from, to)
    )
    console.log(`\nRefactoring imports in ${commands.length} renamed files:`.cyan)
    await spawnList(commands, {}, 15)
  })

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
  const inRenamed = await refactorImportsInRenamed(renamed)()
  const fromRenamed = await refactorImportsFromRenamed(renamed)(filesToRefactor)
  return mergeReports(inRenamed, fromRenamed)
}
