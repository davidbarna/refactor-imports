const { test } = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { getRenamedFilesFromGitStatus } = require('../lib/utils/git')

test('rejects with the git error when run outside a git repository', async () => {
  const cwd = process.cwd()
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))
  process.chdir(dir)
  try {
    await assert.rejects(getRenamedFilesFromGitStatus(), /not a git repository/i)
  } finally {
    process.chdir(cwd)
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
