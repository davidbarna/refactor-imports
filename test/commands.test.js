const { test } = require('node:test')
const assert = require('assert')
const { getImportFromRenamedCommand } = require('../lib/utils/commands')

const nodeModulesIgnoreArgs = [
  "--ignore-pattern='node_modules/'",
  "--ignore-pattern='./node_modules/'",
  "--ignore-pattern='./**/node_modules/'"
]

const getArgs = options =>
  getImportFromRenamedCommand('./src', options)('src/a.js', 'src/b.js')[1]

test('skips node_modules folders by default', () => {
  const args = getArgs()
  nodeModulesIgnoreArgs.forEach(arg => assert.ok(args.includes(arg)))
})

test('does not skip node_modules folders with includeNodeModules', () => {
  const args = getArgs({ includeNodeModules: true })
  assert.ok(args.every(arg => !arg.startsWith('--ignore-pattern')))
})
