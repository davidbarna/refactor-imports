const defaultParser = require('../parsers/default')
const transformersFolder = 'refactoring-codemods/lib/transformers'
const importInRenamedTranform = require(`${transformersFolder}/import-relative-transform`)

importInRenamedTranform.parser = defaultParser
/**
 * jscodeshift transform that rewrites the relative module specifiers inside a
 * renamed (moved) file, so they keep resolving to the same modules from its new
 * location.
 *
 * It finds every string literal in the file that is the source of an `import`,
 * a `require(...)` call assigned to a variable, an `export ... from` or an
 * `export * from`, and that is a relative path (starts with `.`). Each one is
 * resolved against the directory of the previous file path, then written again
 * relative to the directory of the new file path, with a leading `./` when needed.
 * Package names and other non-relative specifiers are left untouched.
 *
 * The previous path is taken from `options.prevFilePath`, or, when `options.paths`
 * is an array, from the pair whose `nextFilePath` equals the file being
 * transformed. If no previous path is found, or no relative specifier is found,
 * the transform returns `null`, which jscodeshift reads as no change.
 *
 * The file is parsed with the default babylon parser from `../parsers/default`.
 *
 * @param {{path: string, source: string}} file - The jscodeshift file: `path` is
 * the current path of the renamed file and `source` is its content.
 * @param {{jscodeshift: Object}} api - The jscodeshift API. Only `api.jscodeshift`
 * (the `j` helper) is used.
 * @param {Object} options - Transform options. Either `prevFilePath`, the absolute
 * path of the file before the rename, or `paths`, an array of
 * `{ prevFilePath, nextFilePath }` pairs. `printOptions` is passed to recast when
 * printing the result.
 * @returns {?string} The transformed source code, or `null` when there is no
 * previous path or no relative import to rewrite.
 *
 * @example
 * // Button.js moved from src/components/Button.js to src/ui/Button.js, and it
 * // imports a helper that stays in src/components/helpers.js.
 * // Before:
 * import { format } from './helpers'
 * // After:
 * import { format } from '../components/helpers'
 */
module.exports = importInRenamedTranform
