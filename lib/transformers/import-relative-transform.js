const defaultParser = require('../parsers/default')
const { withImportsReport } = require('../utils/report')
const transformersFolder = 'refactoring-codemods/lib/transformers'
const importInRenamedTranform = require(`${transformersFolder}/import-relative-transform`)

importInRenamedTranform.parser = defaultParser
module.exports = withImportsReport(importInRenamedTranform)
