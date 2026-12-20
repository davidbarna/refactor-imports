const { resolve } = require('path')
const transformersFolder = __dirname + '/../transformers'
const importFromRenamedTranformPath = `${transformersFolder}/import-declaration-transform`
const importInRenamedTranformPath = `${transformersFolder}/import-relative-transform`
const jscodeshiftBinPath = require.resolve('jscodeshift/bin/jscodeshift.sh')

/**
 * Quotes a path so the shell used by `{ shell: true }` passes it as a single
 * argument, even when it contains spaces.
 *
 * @param {string} value - Path to quote.
 * @returns {string} The path wrapped in single quotes.
 */
const shellQuote = value => `'${value.replace(/'/g, "'\\''")}'`

/**
 * Creates a curried factory that builds the jscodeshift command which runs a
 * transform over a set of files, passing it the paths of a renamed file pair.
 *
 * @param {string} tranformPath - Absolute path (without extension) of the
 * jscodeshift transform module to run. It is resolved with `require.resolve`.
 * @returns {function(string): function(string, string): Array} A function that
 * takes the files to refactor and returns a second function, which takes the
 * previous and next paths of the renamed file and builds the command.
 */
const getCodeShiftCommand = tranformPath => filesToRefactor => (
  prevFile,
  nextFile
) => [
  jscodeshiftBinPath,
  [
    filesToRefactor,
    // '--silent',
    // '-d',
    `-t ${require.resolve(tranformPath)}`,
    `--prevFilePath=${shellQuote(resolve(prevFile))}`,
    `--nextFilePath=${shellQuote(resolve(nextFile))}`
  ],
  { shell: true },
  nextFile
]

/**
 * Builds the command that refactors the imports pointing to a renamed file,
 * using the import-declaration transform.
 *
 * @param {string} filesToRefactor - Files (paths or globs) that jscodeshift
 * should process and whose imports may point to the renamed file.
 * @returns {function(string, string): Array} A function that takes the
 * previous path (`prevFile`) and the next path (`nextFile`) of the renamed
 * file, and returns the command as an array of
 * `[binPath, args, options, nextFile]`: the jscodeshift binary path, the
 * argument list (files, transform flag and both file paths), the spawn options
 * (`{ shell: true }`) and `nextFile` unchanged.
 */
exports.getImportFromRenamedCommand = getCodeShiftCommand(
  importFromRenamedTranformPath
)

/**
 * Builds the command that refactors the relative imports inside a renamed
 * file, using the import-relative transform, so they keep resolving to the
 * same modules after the file has moved.
 *
 * @param {string} filesToRefactor - Files (paths or globs) that jscodeshift
 * should process; normally the renamed file itself.
 * @returns {function(string, string): Array} A function that takes the
 * previous path (`prevFile`) and the next path (`nextFile`) of the renamed
 * file, and returns the command as an array of
 * `[binPath, args, options, nextFile]`: the jscodeshift binary path, the
 * argument list (files, transform flag and both file paths), the spawn options
 * (`{ shell: true }`) and `nextFile` unchanged.
 */
exports.getImportInRenamedCommand = to =>
  getCodeShiftCommand(importInRenamedTranformPath)(shellQuote(to))
