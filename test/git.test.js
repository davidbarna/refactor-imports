const { test } = require('node:test')
const assert = require('node:assert')
const os = require('os')
const fs = require('fs')
const path = require('path')
const { getRenamedFilesFromGitStatus } = require('../lib/utils/git')

test('rejects with a git error when run outside a git repository', async () => {
  const cwd = process.cwd()
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))
  process.chdir(dir)
  try {
    await assert.rejects(getRenamedFilesFromGitStatus(), err => {
      assert.ok(!(err instanceof TypeError), `unexpected TypeError: ${err}`)
      assert.match(String(err.message || err), /not a git repository/i)
      return true
    })
  } finally {
    process.chdir(cwd)
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
