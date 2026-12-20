const defaultParser = require('../parsers/default')
const transformersFolder = 'refactoring-codemods/lib/transformers'
const importInRenamedTranform = require(`${transformersFolder}/import-relative-transform`)

importInRenamedTranform.parser = defaultParser
/**
 * jscodeshift transform that fixes the relative imports of a file that has been renamed or moved.
 *
 * Run it on the single file that moved. It re-exports the importRelativeTransform from
 * refactoring-codemods, with the default Babel parser attached as `parser`.
 *
 * @param {{ path: string, source: string }} file - The moved file. `path` is its absolute new location.
 * @param {{ jscodeshift: object }} api - The jscodeshift API. `api.jscodeshift` is the `j` used to build the AST.
 * @param {object} options - Either `prevFilePath` (absolute path before the move), or `paths`, an array of
 *   `{ prevFilePath, nextFilePath }`. With `paths`, the entry whose nextFilePath equals `file.path` is used.
 *
 * Changes: every relative string literal (starting with '.') in an ImportDeclaration, a `require()`
 * assigned to an identifier, an `export ... from` or an `export * from` is resolved from the old
 * directory and rewritten relative to the new one, so it still points at the same module.
 * Non-relative specifiers such as 'lodash' are left alone.
 *
 * Returns null (a no-op) when no previous path is known for the file or when it has no relative
 * imports. Otherwise returns the transformed source as a string.
 *
 * Example, with a file moved from src/components/Button.js to src/ui/buttons/Button.js:
 *   before: import { format } from '../utils/format';
 *   after:  import { format } from '../../utils/format';
 */
module.exports = importInRenamedTranform
