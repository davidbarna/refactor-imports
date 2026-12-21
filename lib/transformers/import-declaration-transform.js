const defaultParser = require('../parsers/default')
const withImportsReport = require('./with-imports-report')
const transformersFolder = 'refactoring-codemods/lib/transformers'
const importFromRenamedTranform = require(`${transformersFolder}/import-declaration-transform`)

module.exports = {
  default: withImportsReport(importFromRenamedTranform.default),
  parser: defaultParser
}
