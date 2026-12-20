const defaultParser = require('../parsers/default')
const transformersFolder = 'refactoring-codemods/lib/transformers'
const importFromRenamedTranform = require(`${transformersFolder}/import-declaration-transform`)

importFromRenamedTranform.parser = defaultParser
/**
 * jscodeshift transform that rewrites every import of a renamed or moved file.
 *
 * Run it on each source or test file that may depend on the renamed file. It re-exports
 * the importDeclarationTransform from refactoring-codemods, with the default Babel parser
 * attached as `parser`.
 *
 * @param {{ path: string, source: string }} file - The file to transform. `path` is its absolute location.
 * @param {{ jscodeshift: object }} api - The jscodeshift API. `api.jscodeshift` is the `j` used to build the AST.
 * @param {object} options - Either `prevFilePath` and `nextFilePath` (absolute paths before and after the rename),
 *   or `paths`, an array of `{ prevFilePath, nextFilePath }` for several renames at once.
 *
 * Changes: every string literal in an ImportDeclaration, a `require()` assigned to an identifier,
 * an `export ... from` or an `export * from` that resolves (ignoring the extension) to prevFilePath
 * is replaced by the path from this file's directory to nextFilePath. The new path has no extension
 * and starts with './' when it is not already relative. Other literals are left alone.
 *
 * Returns the transformed source as a string. When nothing matches, it is the unchanged source.
 *
 * Example, with a file moved from src/bar.js to src/new/path/to/bar.js and a dependent at src/app.js:
 *   before: import foo from './bar';
 *   after:  import foo from './new/path/to/bar';
 */
module.exports = importFromRenamedTranform
