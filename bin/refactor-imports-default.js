/* eslint no-console:0 */

const program = require('commander')
const { showError } = require('@s-ui/helpers/cli')
const { refactorImportsWithGitStatus } = require('../lib/index.js')

const cwd = process.cwd()
const helpMessage = `  Description:
    Refactors imports in all renamed files and imports that point to the file.
    Renamed files are retrieved from git status commands.
    Example: if src/foo.js has been renamed to src/new/path/to/foo.js
      import foo from './foo'; becomes import foo from './new/path/to/foo';

  Examples:
  $ refactor-imports .
  $ refactor-imports src test`

program
  .usage('<file ...>', 'src')
  .on('--help', () => console.log(helpMessage))
  .parse(process.argv)

const startTime = Date.now()

refactorImportsWithGitStatus(program.args.join(' '))
  .then(renamedCount => {
    const elapsedSeconds = ((Date.now() - startTime) / 1000).toFixed(1)
    console.log(`\nRefactored imports in ${renamedCount} files in ${elapsedSeconds} s`)
  })
  .catch(showError)
