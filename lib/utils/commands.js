const { resolve } = require('path')
const transformersFolder = __dirname + '/../transformers'
const importFromRenamedTranformPath = `${transformersFolder}/import-declaration-transform`
const importInRenamedTranformPath = `${transformersFolder}/import-relative-transform`
const jscodeshiftBinPath = require.resolve('jscodeshift/bin/jscodeshift.sh')
// jscodeshift's ignore matching (micromatch 2) needs one pattern per path prefix:
// relative, "./" prefixed, and nested node_modules folders.
// Quoted so the shell does not expand the globs before jscodeshift receives them.
const nodeModulesIgnorePatterns = [
  'node_modules/',
  './node_modules/',
  './**/node_modules/'
].map(pattern => `--ignore-pattern='${pattern}'`)

const getCodeShiftCommand = tranformPath => (
  filesToRefactor,
  { includeNodeModules = false } = {}
) => (prevFile, nextFile) => [
  jscodeshiftBinPath,
  [
    filesToRefactor,
    // '--silent',
    // '-d',
    ...(includeNodeModules ? [] : nodeModulesIgnorePatterns),
    `-t ${require.resolve(tranformPath)}`,
    `--prevFilePath=${resolve(prevFile)}`,
    `--nextFilePath=${resolve(nextFile)}`
  ],
  { shell: true },
  nextFile
]

exports.getImportFromRenamedCommand = getCodeShiftCommand(
  importFromRenamedTranformPath
)

exports.getImportInRenamedCommand = getCodeShiftCommand(
  importInRenamedTranformPath
)
