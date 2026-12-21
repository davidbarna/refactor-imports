const { test } = require('node:test')
const assert = require('assert')
const { execFileSync, spawnSync } = require('child_process')
const { mkdtempSync, rmSync, writeFileSync } = require('fs')
const { tmpdir } = require('os')
const { join, resolve } = require('path')
const pkg = require('../package.json')

const bin = resolve(__dirname, '../bin/refactor-imports.js')

const run = args =>
  execFileSync(process.execPath, [bin, ...args], { encoding: 'utf8' })

const { NO_COLOR, FORCE_COLOR, ...envWithoutColorVars } = process.env

const runInRepo = (cwd, args, env = {}) =>
  spawnSync(process.execPath, [bin, ...args], {
    cwd,
    encoding: 'utf8',
    env: { ...envWithoutColorVars, ...env }
  })

const createRepoWithRenamedFile = () => {
  const dir = mkdtempSync(join(tmpdir(), 'refactor-imports-'))
  const git = (...args) =>
    execFileSync(
      'git',
      [
        '-c',
        'user.name=test',
        '-c',
        'user.email=test@example.com',
        '-c',
        'commit.gpgsign=false',
        ...args
      ],
      { cwd: dir, stdio: 'ignore' }
    )
  git('init', '-q')
  writeFileSync(join(dir, 'foo.js'), 'export const foo = 1\n')
  git('add', 'foo.js')
  git('commit', '-q', '-m', 'init')
  git('mv', 'foo.js', 'bar.js')
  return dir
}

const withRepo = fn => {
  const dir = createRepoWithRenamedFile()
  try {
    return fn(dir)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

const ANSI_ESCAPE = /\x1b\[/

test('--version prints the package version and exits with code 0', () => {
  assert.strictEqual(run(['--version']).trim(), pkg.version)
})

test('-v prints the package version and exits with code 0', () => {
  assert.strictEqual(run(['-v']).trim(), pkg.version)
})

test('colours are printed when forced and --no-color is not given', () =>
  withRepo(dir => {
    const { stdout } = runInRepo(dir, ['in-renamed'], { FORCE_COLOR: '1' })
    assert.match(stdout, ANSI_ESCAPE)
  }))

test('--no-color prints every line without colours', () =>
  withRepo(dir => {
    const { stdout, stderr } = runInRepo(dir, ['in-renamed', '--no-color'], {
      FORCE_COLOR: '1'
    })
    assert.match(stdout, /Refactoring imports in 1 renamed files/)
    assert.doesNotMatch(stdout, ANSI_ESCAPE)
    assert.doesNotMatch(stderr, ANSI_ESCAPE)
  }))

test('--no-color given before the subcommand prints without colours', () =>
  withRepo(dir => {
    const { stdout } = runInRepo(dir, ['--no-color', 'from-renamed', '.'], {
      FORCE_COLOR: '1'
    })
    assert.match(stdout, /Refactoring all imports pointing to 1 renamed files/)
    assert.doesNotMatch(stdout, ANSI_ESCAPE)
  }))

test('NO_COLOR prints every line without colours', () =>
  withRepo(dir => {
    const { stdout, stderr } = runInRepo(dir, ['in-renamed'], {
      FORCE_COLOR: '1',
      NO_COLOR: '1'
    })
    assert.match(stdout, /Refactoring imports in 1 renamed files/)
    assert.doesNotMatch(stdout, ANSI_ESCAPE)
    assert.doesNotMatch(stderr, ANSI_ESCAPE)
  }))

test('an empty NO_COLOR does not disable colours', () =>
  withRepo(dir => {
    const { stdout } = runInRepo(dir, ['in-renamed'], {
      FORCE_COLOR: '1',
      NO_COLOR: ''
    })
    assert.match(stdout, ANSI_ESCAPE)
  }))
