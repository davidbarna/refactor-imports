const { readFileSync } = require('fs')
const { resolve } = require('path')
const jscodeshift = require('jscodeshift')
const importInRenamedTransform = require('../transformers/import-relative-transform')

const transform = importInRenamedTransform.default
const j = jscodeshift.withParser(importInRenamedTransform.parser)

const getLiteralValues = source =>
  j(source)
    .find(j.Literal)
    .nodes()
    .map(node => node.value)

/**
 * Returns the import paths that the in-renamed transform would change in
 * nextFile, without writing it
 */
exports.getImportInRenamedChanges = (prevFile, nextFile) => {
  const source = readFileSync(nextFile, 'utf8')
  const output = transform(
    { path: resolve(nextFile), source },
    { j, jscodeshift: j },
    { prevFilePath: resolve(prevFile), nextFilePath: resolve(nextFile) }
  )
  if (!output) return []

  const before = getLiteralValues(source)
  const after = getLiteralValues(output)
  return before
    .map((from, index) => ({ from, to: after[index] }))
    .filter(({ from, to }) => typeof from === 'string' && from !== to)
}
