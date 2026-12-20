const { test } = require('node:test')
const assert = require('node:assert')
const { execFileSync, spawnSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')
const {
  refactorImportsWithGitStatus,
  refactorImportsFromRenamedWithGitStatus,
  refactorImportsInRenamedWithGitStatus
} = require('../lib/index.js')
const { NoRenamedFilesError } = require('../lib/utils/git')

const NO_RENAMED_FILES_MESSAGE =
  'No renamed files are staged. Stage your renames with git mv first.'
const binPath = path.join(__dirname, '../bin/refactor-imports-default.js')

const createRepoWithoutRenamedFiles = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))
  execFileSync('git', ['init', '-q'], { cwd: dir })
  fs.writeFileSync(path.join(dir, 'foo.js'), "export default 'foo'\n")
  execFileSync('git', ['add', 'foo.js'], { cwd: dir })
  return dir
}

const withCwd = async (dir, fn) => {
  const previousCwd = process.cwd()
  process.chdir(dir)
  try {
    return await fn()
  } finally {
    process.chdir(previousCwd)
  }
}

const captureLogs = async fn => {
  const logs = []
  const originalLog = console.log
  console.log = (...args) => logs.push(args.join(' '))
  try {
    await fn()
  } finally {
    console.log = originalLog
  }
  return logs
}

test('lib: rejects without running refactoring when no renamed files are staged', async () => {
  const dir = createRepoWithoutRenamedFiles()
  const entryPoints = [
    () => refactorImportsWithGitStatus('.'),
    () => refactorImportsFromRenamedWithGitStatus('.'),
    () => refactorImportsInRenamedWithGitStatus()
  ]

  for (const entryPoint of entryPoints) {
    const logs = await captureLogs(() =>
      withCwd(dir, () =>
        assert.rejects(entryPoint(), error => {
          assert.ok(error instanceof NoRenamedFilesError)
          assert.strictEqual(error.message, NO_RENAMED_FILES_MESSAGE)
          return true
        })
      )
    )
    assert.deepStrictEqual(logs, [])
  }
})

test('cli: exits with code 1 and a yellow message when no renamed files are staged', () => {
  const dir = createRepoWithoutRenamedFiles()
  const result = spawnSync(process.execPath, [binPath, '.'], {
    cwd: dir,
    encoding: 'utf8',
    env: { ...process.env, FORCE_COLOR: '1' }
  })

  assert.strictEqual(result.status, 1)
  assert.ok(result.stdout.includes(`\u001b[33m${NO_RENAMED_FILES_MESSAGE}`))
  assert.ok(!result.stdout.includes('Refactoring'))
})
