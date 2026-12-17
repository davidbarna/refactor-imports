const assert = require('assert')
const { mkdtempSync } = require('fs')
const { tmpdir } = require('os')
const { join } = require('path')
const { getRenamedFilesFromGitStatus } = require('../lib/utils/git')

// Runs with: npm test
process.chdir(mkdtempSync(join(tmpdir(), 'refactor-imports-')))

getRenamedFilesFromGitStatus()
  .then(() => assert.fail('should reject outside a git repository'))
  .catch(err => {
    if (err && err.code === 'ERR_ASSERTION') throw err
    assert.ok(err, 'should reject with an error')
    console.log('git: ok')
  })
