#!/usr/bin/env node

const program = require('commander')
const pkg = require('../package.json')
const version = pkg.version

program.version(version, '-v, --version')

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

// Commander 2 forwards only the options placed after a subcommand,
// so --json is moved to the end of the arguments
const args = process.argv.slice(2).filter(arg => arg !== '--json')
const json = process.argv.includes('--json') ? ['--json'] : []
program.parse([...process.argv.slice(0, 2), ...args, ...json])
