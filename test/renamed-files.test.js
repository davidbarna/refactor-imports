const { test, describe, before, after } = require('node:test')
const assert = require('node:assert/strict')
const { execFileSync, spawnSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { getRenamedFilesFromGitStatus } = require('../lib/utils/git.js')

const BIN_DIR = path.join(__dirname, '..', 'bin')
const NO_RENAMED_FILES_MESSAGE =
  'No renamed files staged: stage your renames with git mv first'
const BINS = [
  'refactor-imports-default.js',
  'refactor-imports-in-renamed.js',
  'refactor-imports-from-renamed.js'
]

const git = (cwd, args) =>
  execFileSync('git', args, {
    cwd,
    stdio: 'pipe',
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: 'test',
      GIT_AUTHOR_EMAIL: 'test@test.com',
      GIT_COMMITTER_NAME: 'test',
      GIT_COMMITTER_EMAIL: 'test@test.com'
    }
  })

const createRepo = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))
  git(dir, ['init', '-q'])
  fs.writeFileSync(path.join(dir, 'foo.js'), 'export default 1\n')
  git(dir, ['add', 'foo.js'])
  git(dir, ['commit', '-q', '-m', 'init'])
  return dir
}

const runBin = (cwd, bin) =>
  spawnSync(process.execPath, [path.join(BIN_DIR, bin)], {
    cwd,
    encoding: 'utf8'
  })

describe('getRenamedFilesFromGitStatus', () => {
  let repo
  let previousCwd

  before(() => {
    repo = createRepo()
    previousCwd = process.cwd()
    process.chdir(repo)
  })

  after(() => {
    process.chdir(previousCwd)
    fs.rmSync(repo, { recursive: true, force: true })
  })

  test('resolves with the staged renames when some are staged', async () => {
    git(repo, ['mv', 'foo.js', 'bar.js'])
    try {
      const renamed = await getRenamedFilesFromGitStatus()
      assert.deepEqual(renamed, [{ from: 'foo.js', to: 'bar.js' }])
    } finally {
      git(repo, ['reset', '-q', '--hard', 'HEAD'])
    }
  })

  test('rejects with a clear message when no renames are staged', async () => {
    await assert.rejects(getRenamedFilesFromGitStatus(), {
      message: NO_RENAMED_FILES_MESSAGE
    })
  })
})

describe('CLI without staged renames', () => {
  let repo

  before(() => {
    repo = createRepo()
  })

  after(() => {
    fs.rmSync(repo, { recursive: true, force: true })
  })

  BINS.forEach(bin => {
    test(`${bin} exits with code 1 and prints a clear message`, () => {
      const result = runBin(repo, bin)
      assert.equal(result.status, 1)
      assert.ok(result.stderr.includes(NO_RENAMED_FILES_MESSAGE), result.stderr)
    })
  })
})

describe('CLI with staged renames', () => {
  let repo

  before(() => {
    repo = createRepo()
    git(repo, ['mv', 'foo.js', 'bar.js'])
  })

  after(() => {
    fs.rmSync(repo, { recursive: true, force: true })
  })

  test('does not report the missing renames error', () => {
    const result = runBin(repo, 'refactor-imports-in-renamed.js')
    assert.ok(!result.stderr.includes(NO_RENAMED_FILES_MESSAGE), result.stderr)
  })
})
