const defaultParser = require('../parsers/default')
const transformersFolder = 'refactoring-codemods/lib/transformers'
const importFromRenamedTranform = require(`${transformersFolder}/import-declaration-transform`)

importFromRenamedTranform.parser = defaultParser

/**
 * jscodeshift transform that updates the module paths of import declarations,
 * `require` calls, and re-exports (`export ... from`, `export * from`) which
 * point to a renamed file, so that they reference the file's new location.
 *
 * The transform is provided by the `refactoring-codemods` package. This module
 * exposes it as-is, with `parser` set to the default parser of this project
 * (see `lib/parsers/default.js`), so it can be used directly with jscodeshift.
 *
 * @type {Object} The transform module. Its transform function is `default`
 *   (`(file, api, options) => string`) and it has a `parser` property.
 */
module.exports = importFromRenamedTranform
