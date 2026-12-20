const defaultParser = require('../parsers/default')
const transformersFolder = 'refactoring-codemods/lib/transformers'
const importFromRenamedTranform = require(`${transformersFolder}/import-declaration-transform`)

importFromRenamedTranform.parser = defaultParser
/**
 * jscodeshift transform that rewrites the module specifiers of import declarations,
 * require() calls and re-exports (`export ... from`, `export * from`) which point at a
 * renamed file, so that they point at the file's new location.
 *
 * This is the `importDeclarationTransform` from the `refactoring-codemods` package,
 * re-exported here with `parser` set to the default babylon parser (../parsers/default).
 *
 * @param {{path: string, source: string}} file File to transform. `path` is the file's location,
 *   used to resolve relative specifiers; `source` is its code.
 * @param {{jscodeshift: Function}} api jscodeshift API. `jscodeshift` is the instance used to
 *   parse and modify `source`.
 * @param {Object} options Transform options. `paths` is an array of `{prevFilePath, nextFilePath}`
 *   renames to apply; when it is not an array, `options` itself is used as a single rename.
 *   `printOptions` (optional, default `{}`) is passed to recast when printing the result.
 * @returns {string} The transformed source code. Specifiers that match no rename are left as they were.
 */
module.exports = importFromRenamedTranform
