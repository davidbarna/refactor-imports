const assert = require('assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { test } = require('node:test')
const { getRenamedFilesFromGitStatus } = require('../../lib/utils/git')

test('getRenamedFilesFromGitStatus rejects with the git error outside a git repository', async () => {
  const cwd = process.cwd()
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))
  process.chdir(tmpDir)
  try {
    const error = await getRenamedFilesFromGitStatus().then(
      () => null,
      err => err
    )
    assert.ok(error, 'expected the promise to reject')
    assert.notStrictEqual(error.constructor, TypeError)
    assert.match(String(error.message || error), /not a git repository/)
  } finally {
    process.chdir(cwd)
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
})
