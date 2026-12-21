const assert = require('assert')
const { execFileSync, spawnSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')

const binDir = path.join(__dirname, '..', 'bin')
const bins = [
  'refactor-imports-default.js',
  'refactor-imports-from-renamed.js',
  'refactor-imports-in-renamed.js'
]
const NO_RENAMED_FILES_MESSAGE =
  'No renamed files are staged. Stage your renames with git mv first.'
const YELLOW = '\u001b[33m'

const git = (cwd, args) => execFileSync('git', args, { cwd, stdio: 'pipe' })

const createRepo = ({ stageRename }) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))
  git(cwd, ['init', '-q'])
  git(cwd, ['config', 'user.email', 'test@example.com'])
  git(cwd, ['config', 'user.name', 'test'])
  fs.writeFileSync(path.join(cwd, 'foo.js'), 'export default 1\n')
  git(cwd, ['add', '.'])
  git(cwd, ['commit', '-q', '-m', 'init'])
  if (stageRename) {
    git(cwd, ['mv', 'foo.js', 'bar.js'])
  }
  return cwd
}

const runBin = (bin, cwd) =>
  spawnSync(process.execPath, [path.join(binDir, bin), '.'], {
    cwd,
    encoding: 'utf8',
    env: { ...process.env, FORCE_COLOR: '1' }
  })

for (const bin of bins) {
  const cwd = createRepo({ stageRename: false })
  const result = runBin(bin, cwd)
  const output = result.stdout + result.stderr

  assert.strictEqual(result.status, 1, `${bin}: exits with code 1`)
  assert.ok(
    output.includes(YELLOW + NO_RENAMED_FILES_MESSAGE),
    `${bin}: prints the message in yellow`
  )
  assert.ok(
    !output.includes('Refactoring'),
    `${bin}: skips the refactoring steps`
  )
  assert.ok(!output.includes('✖ Error'), `${bin}: no extra error banner`)
  console.log(`${bin}: ok (no renamed files)`)
}

for (const bin of bins) {
  const cwd = createRepo({ stageRename: true })
  const result = runBin(bin, cwd)
  const output = result.stdout + result.stderr

  assert.ok(
    !output.includes(NO_RENAMED_FILES_MESSAGE),
    `${bin}: does not warn when renames are staged`
  )
  assert.ok(output.includes('Refactoring'), `${bin}: runs the refactoring`)
  console.log(`${bin}: ok (renamed files staged)`)
}
