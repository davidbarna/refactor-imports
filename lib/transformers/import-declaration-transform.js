const defaultParser = require('../parsers/default')
const { withImportsReport } = require('../utils/report')
const transformersFolder = 'refactoring-codemods/lib/transformers'
const importFromRenamedTranform = require(`${transformersFolder}/import-declaration-transform`)

importFromRenamedTranform.parser = defaultParser
module.exports = withImportsReport(importFromRenamedTranform)
