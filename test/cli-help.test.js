const assert = require('assert')
const { execFileSync } = require('child_process')
const path = require('path')

// Runs with: node test/cli-help.test.js
const cli = path.join(__dirname, '..', 'bin', 'refactor-imports.js')
const help = execFileSync(process.execPath, [cli, '--help'], { encoding: 'utf8' })
const inRenamedLine = help.split('\n').find(line => line.includes('in-renamed'))

assert.ok(inRenamedLine, 'in-renamed command is listed in help')
assert.ok(inRenamedLine.includes('other files in renamed files.'), 'in-renamed description is spelled correctly')
assert.ok(!/remaned/.test(help), 'help has no "remaned" typo')
console.log('cli-help: ok')
