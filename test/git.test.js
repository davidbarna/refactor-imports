const { test } = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { getRenamedFilesFromGitStatus } = require('../lib/utils/git')

test('rejects with the git error when git status fails', async () => {
  const cwd = process.cwd()
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))
  process.chdir(dir)
  try {
    await assert.rejects(getRenamedFilesFromGitStatus(), /not a git repository/)
  } finally {
    process.chdir(cwd)
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
