const assert = require('assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { getRenamedFilesFromGitStatus } = require('../lib/utils/git')

// Runs with: node test/git.test.js
// Outside a git repository, git status fails and the promise must reject.
const run = async () => {
  const cwd = process.cwd()
  process.chdir(fs.mkdtempSync(path.join(os.tmpdir(), 'not-a-repo-')))
  try {
    await assert.rejects(getRenamedFilesFromGitStatus(), /not a git repository/)
  } finally {
    process.chdir(cwd)
  }
  console.log('git: ok')
}

run().catch(err => {
  console.error(err)
  process.exit(1)
})
