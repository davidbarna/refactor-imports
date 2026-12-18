#!/usr/bin/env node

const program = require('commander')
const pkg = require('../package.json')
const version = pkg.version

program.version(version, '    --version')

program.command('default', 'Refactor imports in renamed files and imports pointing to them.', {
  isDefault: true
})

program.command(
  'from-renamed',
  'Refactor imports pointing to renamed files in other files.'
)

program.command(
  'in-renamed',
  'Refactor imports inside renamed files.'
)

program.parse(process.argv)
