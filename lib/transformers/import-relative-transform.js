const defaultParser = require('../parsers/default')
const withImportsReport = require('./with-imports-report')
const transformersFolder = 'refactoring-codemods/lib/transformers'
const importInRenamedTranform = require(`${transformersFolder}/import-relative-transform`)

module.exports = {
  default: withImportsReport(importInRenamedTranform.default),
  parser: defaultParser
}
