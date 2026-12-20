const { test } = require('node:test')
const assert = require('node:assert')
const { execFileSync, spawnSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')

const bin = path.join(__dirname, '..', 'bin', 'refactor-imports-default.js')

const createRepoWithRenamedFile = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))
  const git = args => execFileSync('git', args, { cwd: dir, stdio: 'ignore' })
  fs.mkdirSync(path.join(dir, 'src', 'lib'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'src', 'lib', 'foo.js'), 'export const a = 1\n')
  fs.writeFileSync(
    path.join(dir, 'src', 'main.js'),
    "import { a } from './lib/foo'\nconsole.log(a)\n"
  )
  git(['init', '-q'])
  git(['config', 'user.email', 'test@example.com'])
  git(['config', 'user.name', 'test'])
  git(['add', '.'])
  git(['commit', '-qm', 'init'])
  fs.mkdirSync(path.join(dir, 'src', 'moved'))
  git(['mv', 'src/lib/foo.js', 'src/moved/foo.js'])
  return dir
}

const runBin = (args, t) => {
  const dir = createRepoWithRenamedFile()
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  return spawnSync(process.execPath, [bin, ...args], {
    cwd: dir,
    encoding: 'utf8'
  })
}

test('prints per-file lines by default', t => {
  const { status, stdout } = runBin(['src'], t)

  assert.strictEqual(status, 0)
  assert.match(stdout, /src\/moved\/foo\.js \[completed\]/)
})

test('--quiet hides per-file lines and prints only the summary', t => {
  const { status, stdout } = runBin(['--quiet', 'src'], t)

  assert.strictEqual(status, 0)
  assert.doesNotMatch(stdout, /\[started\]|\[completed\]/)
  assert.doesNotMatch(stdout, /Refactoring/)
  assert.match(stdout, /Refactored imports in 1 renamed files\./)
  assert.match(stdout, /Refactored imports pointing to 1 renamed files\./)
})
