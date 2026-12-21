const { relative } = require('path')
const defaultParser = require('../parsers/default')
const transformersFolder = 'refactoring-codemods/lib/transformers'
const importFromRenamedTranform = require(`${transformersFolder}/import-declaration-transform`).default

const getLiteralValues = (j, source) =>
  j(source)
    .find(j.Literal)
    .paths()
    .map(path => path.value.value)

const logChangedImports = (file, api, output) => {
  const j = api.jscodeshift
  const before = getLiteralValues(j, file.source)
  const after = getLiteralValues(j, output)
  const changes = before
    .map((from, index) => ({ from, to: after[index] }))
    .filter(({ from, to }) => from !== to)

  if (changes.length === 0) return

  console.log(relative(process.cwd(), file.path))
  changes.forEach(({ from, to }) => console.log(`  ${from} -> ${to}`))
}

const importDeclarationTransform = (file, api, options) => {
  const output = importFromRenamedTranform(file, api, options)
  if (options.dry) logChangedImports(file, api, output)
  return output
}

importDeclarationTransform.parser = defaultParser
module.exports = importDeclarationTransform
