const fs = require('fs')
const path = require('path')

const literalValues = (j, source) =>
  j(source)
    .find(j.Literal)
    .nodes()
    .map(({ value }) => value)

const countChangedImports = (j, before, after) => {
  const next = literalValues(j, after)
  const changed = literalValues(j, before).filter(
    (value, index) => value !== next[index]
  )
  return changed.length
}

/**
 * Wraps an import transform so that every file it rewrites is appended, with
 * the number of imports changed, to the report file given by `reportPath`
 */
module.exports = transform => (file, api, options) => {
  const output = transform(file, api, options)
  if (output && output !== file.source && options.reportPath) {
    const count = countChangedImports(api.jscodeshift, file.source, output)
    const report = { file: path.resolve(file.path), count }
    fs.appendFileSync(options.reportPath, JSON.stringify(report) + '\n')
  }
  return output
}
