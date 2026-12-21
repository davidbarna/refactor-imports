const { test } = require('node:test')
const assert = require('node:assert')
const { spawnSync } = require('child_process')
const path = require('path')

const bin = path.join(__dirname, '../bin/refactor-imports-from-renamed.js')

test('from-renamed --help shows a quoted glob example', () => {
  const { stdout, status } = spawnSync(process.execPath, [bin, '--help'], {
    encoding: 'utf8'
  })

  assert.strictEqual(status, 0)
  assert.match(stdout, /^\s*Examples:$/m)
  assert.ok(
    stdout.includes("$ refactor-imports from-renamed './test/**/*.spec.js'"),
    'help text should include the quoted glob example'
  )
})
