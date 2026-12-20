const { test } = require('node:test')
const assert = require('node:assert')
const { spawnSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')

const binFolder = path.join(__dirname, '..', 'bin')
const bins = [
  'refactor-imports-default.js',
  'refactor-imports-from-renamed.js',
  'refactor-imports-in-renamed.js'
]
const noRenamedMessage =
  'No renamed files are staged. Stage your renames with git mv first.'

const createRepoWithoutRenamedFiles = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))
  spawnSync('git', ['init', '-q'], { cwd: dir })
  return dir
}

bins.forEach(bin =>
  test(`${bin} exits 1 with a yellow message when no renamed files are staged`, t => {
    const dir = createRepoWithoutRenamedFiles()
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }))

    const result = spawnSync(
      process.execPath,
      [path.join(binFolder, bin), '.'],
      {
        cwd: dir,
        encoding: 'utf8',
        env: { ...process.env, FORCE_COLOR: '1' }
      }
    )

    assert.strictEqual(result.status, 1)
    assert.ok(result.stdout.includes(`\u001b[33m${noRenamedMessage}\u001b[39m`))
    assert.ok(!result.stdout.includes('Refactoring'))
  })
)
