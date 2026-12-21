const { test } = require('node:test')
const assert = require('node:assert')
const { spawnSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')

const binFolder = path.join(__dirname, '..', 'bin')
const message = 'refactor-imports must run inside a git repository'

const commands = [
  'refactor-imports-default.js',
  'refactor-imports-from-renamed.js',
  'refactor-imports-in-renamed.js'
]

commands.forEach(command => {
  test(`${command} exits with an error outside a git repository`, () => {
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))
    try {
      const result = spawnSync(
        process.execPath,
        [path.join(binFolder, command), '.'],
        {
          cwd: folder,
          encoding: 'utf8',
          env: { ...process.env, FORCE_COLOR: '1' }
        }
      )
      const output = result.stdout + result.stderr

      assert.strictEqual(result.status, 1)
      assert.ok(output.includes(message), output)
      assert.ok(output.includes('\x1b[31m'), 'message should be printed in red')
      assert.ok(!output.includes('Cannot read properties'), output)
    } finally {
      fs.rmSync(folder, { recursive: true, force: true })
    }
  })
})
