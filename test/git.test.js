const { test } = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { getRenamedFilesFromGitStatus } = require('../lib/utils/git')

test('rejects with the git error when not inside a repository', async t => {
  const cwd = process.cwd()
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))
  t.after(() => {
    process.chdir(cwd)
    fs.rmSync(dir, { recursive: true, force: true })
  })
  process.chdir(dir)

  await assert.rejects(getRenamedFilesFromGitStatus(), err => {
    assert.ok(err, 'expected an error')
    assert.notStrictEqual(err instanceof TypeError, true)
    return true
  })
})
