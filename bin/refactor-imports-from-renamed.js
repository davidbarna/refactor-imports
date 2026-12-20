/* eslint no-console:0 */

const program = require('commander')
const fs = require('fs')
const path = require('path')
require('colors')
const { showError } = require('@s-ui/helpers/cli')
const { refactorImportsFromRenamedWithGitStatus } = require('../lib/index.js')

const cwd = process.cwd()
const helpMessage = `  Description:
    Refactors all imports that refer to renamed files.
    Renamed files are retrieved from git status commands.
    Example: if src/foo.js has been renamed to src/new/path/to/foo.js
      import foo from './foo'; becomes import foo from './new/path/to/foo';

  Examples:
  $ refactor-imports from-renamed .
  $ refactor-imports from-renamed src test`

program
  .usage('[options] <file ...>')
  .on('--help', () => console.log(helpMessage))
  .parse(process.argv)

// Glob patterns (e.g. ./test/**/*.spec.js) are checked through their static
// leading folder, the part before the first segment with glob characters.
const getStaticPart = filePath => {
  const segments = filePath.split(path.sep)
  const globIndex = segments.findIndex(segment => /[*?[\]{}()!]/.test(segment))
  if (globIndex === -1) return filePath
  return segments.slice(0, globIndex).join(path.sep) || '.'
}

const missingPaths = program.args.filter(
  filePath => !fs.existsSync(getStaticPart(filePath))
)
if (missingPaths.length) {
  missingPaths.forEach(filePath =>
    console.error(`Path not found: ${filePath}`.red)
  )
  process.exit(1)
}

refactorImportsFromRenamedWithGitStatus(program.args.join(' ')).catch(showError)
