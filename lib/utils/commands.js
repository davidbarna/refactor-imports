const { resolve } = require('path')
const transformersFolder = __dirname + '/../transformers'
const importFromRenamedTranformPath = `${transformersFolder}/import-declaration-transform`
const importInRenamedTranformPath = `${transformersFolder}/import-relative-transform`
const jscodeshiftBinPath = require.resolve('jscodeshift/bin/jscodeshift.sh')

const shellQuote = value => `'${value.replace(/'/g, "'\\''")}'`

const getCodeShiftCommand = tranformPath => filesToRefactor => (
  prevFile,
  nextFile
) => [
  jscodeshiftBinPath,
  [
    filesToRefactor,
    // '--silent',
    // '-d',
    `-t ${shellQuote(require.resolve(tranformPath))}`,
    `--prevFilePath=${shellQuote(resolve(prevFile))}`,
    `--nextFilePath=${shellQuote(resolve(nextFile))}`
  ],
  { shell: true },
  nextFile
]

exports.getImportFromRenamedCommand = getCodeShiftCommand(
  importFromRenamedTranformPath
)

exports.getImportInRenamedCommand = renamedFile =>
  getCodeShiftCommand(importInRenamedTranformPath)(shellQuote(renamedFile))
