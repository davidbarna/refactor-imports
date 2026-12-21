const { test, describe } = require('node:test')
const assert = require('node:assert/strict')
const { execFileSync, spawnSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')

const binFolder = path.join(__dirname, '..', 'bin')
const ANSI_REGEX = /\u001b\[[0-9;]*m/g
const PER_FILE_LINE_REGEX = /\[(started|completed)\]/

const git = (cwd, ...args) =>
  execFileSync(
    'git',
    ['-c', 'user.name=test', '-c', 'user.email=test@example.com', ...args],
    { cwd, stdio: 'pipe' }
  )

const createRepoWithRenamedFiles = () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))
  fs.mkdirSync(path.join(cwd, 'src', 'old'), { recursive: true })
  fs.writeFileSync(path.join(cwd, 'src', 'old', 'foo.js'), 'export const foo = 1\n')
  fs.writeFileSync(path.join(cwd, 'src', 'old', 'bar.js'), 'export const bar = 2\n')
  fs.writeFileSync(
    path.join(cwd, 'src', 'index.js'),
    "import { foo } from './old/foo'\nimport { bar } from './old/bar'\nexport default [foo, bar]\n"
  )
  git(cwd, 'init', '-q')
  git(cwd, 'add', '-A')
  git(cwd, 'commit', '-qm', 'init')

  fs.mkdirSync(path.join(cwd, 'src', 'new'))
  git(cwd, 'mv', 'src/old/foo.js', 'src/new/foo.js')
  git(cwd, 'mv', 'src/old/bar.js', 'src/new/bar.js')
  return cwd
}

const runCli = (cwd, script, args) => {
  const result = spawnSync(process.execPath, [path.join(binFolder, script), ...args], {
    cwd,
    encoding: 'utf8'
  })
  return {
    status: result.status,
    output: (result.stdout + result.stderr).replace(ANSI_REGEX, '')
  }
}

const readIndex = cwd => fs.readFileSync(path.join(cwd, 'src', 'index.js'), 'utf8')

const assertOnlySummary = (output, summary) => {
  assert.doesNotMatch(output, PER_FILE_LINE_REGEX)
  assert.match(output, new RegExp(summary))
}

describe('default command', () => {
  test('prints a line per file in default mode', () => {
    const cwd = createRepoWithRenamedFiles()
    const { status, output } = runCli(cwd, 'refactor-imports.js', ['./src'])

    assert.equal(status, 0)
    assert.match(output, /Refactoring imports in 2 renamed files:/)
    assert.match(output, /src\/new\/foo\.js \[completed\]/)
    assert.match(readIndex(cwd), /['"]\.\/new\/foo['"]/)
  })

  test('--quiet hides per-file lines and prints only the summary', () => {
    const cwd = createRepoWithRenamedFiles()
    const { status, output } = runCli(cwd, 'refactor-imports.js', ['--quiet', './src'])

    assert.equal(status, 0)
    assertOnlySummary(output, 'Refactored imports in 2 renamed files\\.')
    assert.match(output, /Refactored imports pointing to 2 renamed files\./)
    assert.match(readIndex(cwd), /['"]\.\/new\/foo['"]/)
  })

  test('-q is an alias of --quiet', () => {
    const cwd = createRepoWithRenamedFiles()
    const { status, output } = runCli(cwd, 'refactor-imports.js', ['-q', './src'])

    assert.equal(status, 0)
    assertOnlySummary(output, 'Refactored imports in 2 renamed files\\.')
    assert.match(readIndex(cwd), /['"]\.\/new\/foo['"]/)
  })

  test('--quiet still prints errors and exits with an error code', () => {
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-nogit-'))
    const { status, output } = runCli(cwd, 'refactor-imports.js', ['--quiet', './src'])

    assert.equal(status, 1)
    assert.match(output, /An error occurred during command execution/)
    assert.match(output, /not a git repository/)
  })
})

describe('in-renamed command', () => {
  test('--quiet prints only the summary', () => {
    const cwd = createRepoWithRenamedFiles()
    const { status, output } = runCli(cwd, 'refactor-imports-in-renamed.js', ['--quiet'])

    assert.equal(status, 0)
    assertOnlySummary(output, 'Refactored imports in 2 renamed files\\.')
  })

  test('default mode prints a line per file', () => {
    const cwd = createRepoWithRenamedFiles()
    const { status, output } = runCli(cwd, 'refactor-imports-in-renamed.js', [])

    assert.equal(status, 0)
    assert.match(output, /src\/new\/foo\.js \[completed\]/)
  })
})

describe('from-renamed command', () => {
  test('--quiet prints only the summary', () => {
    const cwd = createRepoWithRenamedFiles()
    const { status, output } = runCli(cwd, 'refactor-imports-from-renamed.js', ['--quiet', './src'])

    assert.equal(status, 0)
    assertOnlySummary(output, 'Refactored imports pointing to 2 renamed files\\.')
    assert.match(readIndex(cwd), /['"]\.\/new\/foo['"]/)
  })

  test('default mode prints a line per file', () => {
    const cwd = createRepoWithRenamedFiles()
    const { status, output } = runCli(cwd, 'refactor-imports-from-renamed.js', ['./src'])

    assert.equal(status, 0)
    assert.match(output, /src\/new\/foo\.js \[completed\]/)
  })
})
