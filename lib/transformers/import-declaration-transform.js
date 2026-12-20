const defaultParser = require('../parsers/default')
const transformersFolder = 'refactoring-codemods/lib/transformers'
const importFromRenamedTranform = require(`${transformersFolder}/import-declaration-transform`)

importFromRenamedTranform.parser = defaultParser
/**
 * jscodeshift transform that rewrites the module specifiers pointing to a renamed
 * (moved) file, so they point to its new location.
 *
 * It finds every string literal in the file that is the source of an `import`,
 * a `require(...)` call assigned to a variable, an `export ... from` or an
 * `export * from`. A literal is rewritten when it resolves, relative to the
 * directory of the file being transformed, to the previous path of the renamed
 * file (extension ignored). The new specifier is the next path relative to that
 * same directory, without extension and with a leading `./` when needed. Other
 * literals are left untouched.
 *
 * The file is parsed with the default babylon parser from `../parsers/default`.
 *
 * @param {{path: string, source: string}} file - The jscodeshift file: `path` is
 * the path of the file to refactor (its imports are rewritten) and `source` is
 * its content.
 * @param {{jscodeshift: Object}} api - The jscodeshift API. Only `api.jscodeshift`
 * (the `j` helper) is used.
 * @param {Object} options - Transform options. Either `prevFilePath` and
 * `nextFilePath` (absolute paths of the renamed file, before and after), or
 * `paths`, an array of `{ prevFilePath, nextFilePath }` pairs. `printOptions` is
 * passed to recast when printing the result.
 * @returns {string} The transformed source code. It is returned even when nothing
 * changed.
 *
 * @example
 * // src/App.js imports './components/Button', and Button moved from
 * // src/components/Button.js to src/ui/Button.js.
 * // Before:
 * import Button from './components/Button'
 * // After:
 * import Button from './ui/Button'
 */
module.exports = importFromRenamedTranform
