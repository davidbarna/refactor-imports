const assert = require('assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { getRenamedFilesFromGitStatus } = require('../lib/utils/git')

// Runs with: npm test
// Outside a git repository, git status fails and the promise must be rejected
// (not crash with a TypeError from reading the missing status summary).
const run = async () => {
  const cwd = process.cwd()
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))
  process.chdir(dir)
  try {
    await assert.rejects(getRenamedFilesFromGitStatus(), err => {
      assert.ok(!(err instanceof TypeError), 'should not throw a TypeError')
      return true
    })
  } finally {
    process.chdir(cwd)
    fs.rmdirSync(dir)
  }
  console.log('git: ok')
}

run().catch(err => {
  console.error(err)
  process.exit(1)
})
