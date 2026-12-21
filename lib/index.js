require('colors')
const { mkdtempSync, rmSync } = require('fs')
const { tmpdir } = require('os')
const { join } = require('path')
const { spawnList } = require('@s-ui/helpers/cli')
const { getRenamedFilesFromGitStatus } = require('./utils/git')
const { readReport } = require('./utils/report')
const {
  getImportFromRenamedCommand,
  getImportInRenamedCommand
} = require('./utils/commands')

const getListrOptions = silent => (silent ? { renderer: 'silent' } : {})

const refactorImportsFromRenamed = (
  renamedFiles,
  { reportPath, silent }
) => async filesToRefactor => {
  const commands = renamedFiles.map(({ from, to }) =>
    getImportFromRenamedCommand(filesToRefactor)(from, to, reportPath)
  )
  if (!silent) {
    console.log(
      `\nRefactoring all imports pointing to ${commands.length} renamed files:`
        .cyan
    )
  }
  return spawnList(commands, getListrOptions(silent), 15)
}

const refactorImportsInRenamed = (
  renamedFiles,
  { reportPath, silent }
) => async () => {
  const commands = renamedFiles.map(({ from, to }) =>
    getImportInRenamedCommand(to)(from, to, reportPath)
  )
  if (!silent) {
    console.log(
      `\nRefactoring imports in ${commands.length} renamed files:`.cyan
    )
  }
  return spawnList(commands, getListrOptions(silent), 15)
}

const withReport = async run => {
  const dir = mkdtempSync(join(tmpdir(), 'refactor-imports-'))
  const reportPath = join(dir, 'report.ndjson')
  try {
    await run(reportPath)
    return readReport(reportPath)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

exports.refactorImportsFromRenamedWithGitStatus = (filesToRefactor, options) =>
  withReport(async reportPath => {
    const renamed = await getRenamedFilesFromGitStatus()
    return refactorImportsFromRenamed(renamed, { ...options, reportPath })(
      filesToRefactor
    )
  })

exports.refactorImportsInRenamedWithGitStatus = options =>
  withReport(async reportPath => {
    const renamed = await getRenamedFilesFromGitStatus()
    return refactorImportsInRenamed(renamed, { ...options, reportPath })()
  })

exports.refactorImportsWithGitStatus = (filesToRefactor, options) =>
  withReport(async reportPath => {
    const renamed = await getRenamedFilesFromGitStatus()
    const context = { ...options, reportPath }
    const commandFuncs = [
      () => refactorImportsInRenamed(renamed, context)(),
      () => refactorImportsFromRenamed(renamed, context)(filesToRefactor)
    ]

    return commandFuncs.reduce(
      (promise, func) => promise.then(func),
      Promise.resolve()
    )
  })
