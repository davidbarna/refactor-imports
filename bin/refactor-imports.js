#!/usr/bin/env node

const program = require('commander')
const pkg = require('../package.json')
const version = pkg.version

program.version(version, '-v, --version')
program.option('--no-color', 'Disable coloured output (also honoured via NO_COLOR)')

// Subcommands run in child processes that inherit the environment,
// so the flag is forwarded to them as NO_COLOR.
if (process.argv.includes('--no-color')) process.env.NO_COLOR = '1'

program.command('default', 'Fix all imports from renamed files and in them.', {
  isDefault: true
})

program.command(
  'from-renamed',
  'Refactor imports pointing to renamed files in other files.'
)

program.command(
  'in-renamed',
  'Refactor imports to other files in remaned files.'
)

program.parse(process.argv)
