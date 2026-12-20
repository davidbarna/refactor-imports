const { test } = require('node:test')
const assert = require('node:assert')
const childProcess = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { getRenamedFilesFromGitStatus } = require('../../lib/utils/git')

const run = (command, cwd) =>
  childProcess.execSync(command, { cwd, stdio: 'pipe' })

const withCwd = async (cwd, fn) => {
  const previous = process.cwd()
  process.chdir(cwd)
  try {
    return await fn()
  } finally {
    process.chdir(previous)
  }
}

const createTmpDir = () =>
  fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))

test('rejects with the git error when run outside a git repository', async () => {
  const dir = createTmpDir()

  await withCwd(dir, async () => {
    await assert.rejects(getRenamedFilesFromGitStatus(), error => {
      assert.ok(!(error instanceof TypeError), 'should not throw a TypeError')
      assert.match(String(error), /not a git repository/)
      return true
    })
  })
})

test('returns renamed files when run inside a git repository', async () => {
  const dir = createTmpDir()
  run('git init -q', dir)
  run('git config user.email test@example.com', dir)
  run('git config user.name test', dir)
  fs.writeFileSync(path.join(dir, 'foo.js'), 'export default 1\n')
  run('git add foo.js && git commit -q -m init', dir)
  run('git mv foo.js bar.js', dir)

  const renamed = await withCwd(dir, getRenamedFilesFromGitStatus)

  assert.deepStrictEqual(renamed, [{ from: 'foo.js', to: 'bar.js' }])
})
