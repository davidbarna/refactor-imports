const assert = require('assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { getRenamedFilesFromGitStatus } = require('../lib/utils/git')

// Runs with: node test/git.test.js
const run = async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))
  const cwd = process.cwd()
  process.chdir(dir)
  try {
    await assert.rejects(getRenamedFilesFromGitStatus(), /not a git repository/)
  } finally {
    process.chdir(cwd)
    fs.rmSync(dir, { recursive: true, force: true })
  }
  console.log('git: ok')
}

run().catch(error => {
  console.error(error)
  process.exit(1)
})
