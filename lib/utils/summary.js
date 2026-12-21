const fs = require('fs')
const os = require('os')
const path = require('path')

const pluralize = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

const readReport = reportPath =>
  fs
    .readFileSync(reportPath, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map(line => JSON.parse(line))

/**
 * Runs a refactoring step that writes its changes to a report file and
 * resolves with the summed changes per file
 */
exports.runWithReport = async run => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))
  const reportPath = path.join(dir, 'report.jsonl')
  fs.writeFileSync(reportPath, '')
  try {
    await run(reportPath)
    return exports.mergeReports(readReport(reportPath))
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

exports.mergeReports = (...reports) => {
  const counts = new Map()
  const entries = [].concat(...reports)
  entries.forEach(({ file, count }) =>
    counts.set(file, (counts.get(file) || 0) + count)
  )
  return [...counts]
    .map(([file, count]) => ({ file, count }))
    .sort((a, b) => a.file.localeCompare(b.file))
}

exports.printSummary = changes => {
  if (changes.length === 0) {
    console.log('No imports needed changing')
    return
  }
  changes.forEach(({ file, count }) =>
    console.log(
      `  ${path.relative(process.cwd(), file)}: ${pluralize(count, 'import')}`
    )
  )
  const total = changes.reduce((sum, { count }) => sum + count, 0)
  console.log(
    `Refactored ${pluralize(total, 'import')} in ${pluralize(changes.length, 'file')}`
  )
}
