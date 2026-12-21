const { appendFileSync, existsSync, readFileSync } = require('fs')
const { relative } = require('path')
const defaultParser = require('../parsers/default')

const getLiteralValues = code => {
  const values = []
  const visit = node => {
    if (Array.isArray(node)) return node.forEach(visit)
    if (!node || typeof node !== 'object') return
    if (/Literal$/.test(node.type) && typeof node.value === 'string') {
      values.push(node.value)
    }
    Object.keys(node).forEach(key => visit(node[key]))
  }
  visit(defaultParser.parse(code).program)
  return values
}

const countRewrittenImports = (before, after) => {
  const previous = getLiteralValues(before)
  return getLiteralValues(after).filter((value, i) => value !== previous[i])
    .length
}

/**
 * Wraps a jscodeshift transform so every file it rewrites is appended, with
 * the number of imports rewritten in it, to the report file given as option
 */
exports.withImportsReport = transformModule => {
  const transform = transformModule.default
  const reporting = (file, api, options) => {
    const output = transform(file, api, options)
    if (output == null || !options.reportPath) return output

    const importsRewritten = countRewrittenImports(file.source, output)
    if (importsRewritten > 0) {
      const path = relative(process.cwd(), file.path)
      appendFileSync(
        options.reportPath,
        JSON.stringify({ path, importsRewritten }) + '\n'
      )
    }
    return output
  }
  reporting.parser = transformModule.parser
  return reporting
}

exports.readReport = reportPath => {
  const counts = new Map()
  if (existsSync(reportPath)) {
    readFileSync(reportPath, 'utf8')
      .split('\n')
      .filter(Boolean)
      .map(line => JSON.parse(line))
      .forEach(({ path, importsRewritten }) =>
        counts.set(path, (counts.get(path) || 0) + importsRewritten)
      )
  }
  const files = [...counts]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([path, importsRewritten]) => ({ path, importsRewritten }))
  return { files }
}
