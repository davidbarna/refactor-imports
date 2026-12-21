const { describe, it } = require('node:test')
const assert = require('node:assert')
const { spawnSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')

const binPath = path.join(__dirname, '..', 'bin', 'refactor-imports.js')

const runInRepoWithoutRenamedFiles = args => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))
  spawnSync('git', ['init', '-q'], { cwd })
  return spawnSync('node', [binPath, ...args], { cwd, encoding: 'utf8' })
}

describe('CLI when no renamed files are staged', () => {
  const noRenamedMessage =
    'No renamed files are staged. Stage your renames with git mv first.'

  it('prints the message and exits with code 1 for the default command', () => {
    const result = runInRepoWithoutRenamedFiles(['.'])
    assert.strictEqual(result.status, 1)
    assert.ok(result.stdout.includes(noRenamedMessage), result.stdout)
    assert.ok(!result.stdout.includes('Refactoring'), result.stdout)
  })

  it('prints the message and exits with code 1 for the in-renamed command', () => {
    const result = runInRepoWithoutRenamedFiles(['in-renamed'])
    assert.strictEqual(result.status, 1)
    assert.ok(result.stdout.includes(noRenamedMessage), result.stdout)
    assert.ok(!result.stdout.includes('Refactoring'), result.stdout)
  })

  it('prints the message and exits with code 1 for the from-renamed command', () => {
    const result = runInRepoWithoutRenamedFiles(['from-renamed', '.'])
    assert.strictEqual(result.status, 1)
    assert.ok(result.stdout.includes(noRenamedMessage), result.stdout)
    assert.ok(!result.stdout.includes('Refactoring'), result.stdout)
  })
})
