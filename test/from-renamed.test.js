const { test } = require('node:test')
const assert = require('node:assert')
const { execFileSync } = require('child_process')
const { mkdirSync, mkdtempSync, readFileSync, writeFileSync } = require('fs')
const { tmpdir } = require('os')
const { join } = require('path')
const { getImportFromRenamedCommand } = require('../lib/utils/commands')

const binPath = join(__dirname, '../bin/refactor-imports-from-renamed.js')

const git = (cwd, args) =>
  execFileSync('git', ['-c', 'user.name=test', '-c', 'user.email=test@test.com', ...args], {
    cwd,
    stdio: 'ignore'
  })

const createRenamedRepo = () => {
  const cwd = mkdtempSync(join(tmpdir(), 'refactor-imports-'))
  mkdirSync(join(cwd, 'src/b'), { recursive: true })
  mkdirSync(join(cwd, 'src/new/path'), { recursive: true })
  writeFileSync(join(cwd, 'src/foo.js'), 'export const x = 1\n')
  writeFileSync(join(cwd, 'src/a.js'), "import foo from './foo'\n")
  writeFileSync(join(cwd, 'src/b/c.js'), "import { x } from '../foo'\n")
  git(cwd, ['init', '-q'])
  git(cwd, ['add', '-A'])
  git(cwd, ['commit', '-qm', 'init'])
  git(cwd, ['mv', 'src/foo.js', 'src/new/path/foo.js'])
  return cwd
}

test('from-renamed adds --dry only in dry-run mode', () => {
  const [, dryArgs] = getImportFromRenamedCommand('src', true)('src/foo.js', 'src/bar.js')
  const [, args] = getImportFromRenamedCommand('src')('src/foo.js', 'src/bar.js')

  assert.ok(dryArgs.includes('--dry'))
  assert.ok(!args.includes('--dry'))
})

test('from-renamed --dry-run prints the changes without writing files', () => {
  const cwd = createRenamedRepo()
  const output = execFileSync(process.execPath, [binPath, '--dry-run', 'src'], {
    cwd,
    encoding: 'utf8'
  })

  assert.match(output, /src\/a\.js/)
  assert.match(output, /\.\/foo -> \.\/new\/path\/foo/)
  assert.match(output, /src\/b\/c\.js/)
  assert.match(output, /\.\.\/foo -> \.\.\/new\/path\/foo/)
  assert.strictEqual(readFileSync(join(cwd, 'src/a.js'), 'utf8'), "import foo from './foo'\n")
  assert.strictEqual(readFileSync(join(cwd, 'src/b/c.js'), 'utf8'), "import { x } from '../foo'\n")
})
