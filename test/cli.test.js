const { test } = require('node:test')
const assert = require('assert')
const { execFileSync } = require('child_process')
const { mkdtempSync, writeFileSync, rmSync } = require('fs')
const { tmpdir } = require('os')
const { join, resolve } = require('path')
const pkg = require('../package.json')

const bin = resolve(__dirname, '../bin/refactor-imports.js')
const defaultBin = resolve(__dirname, '../bin/refactor-imports-default.js')

const run = args =>
  execFileSync(process.execPath, [bin, ...args], { encoding: 'utf8' })

const git = (cwd, args) =>
  execFileSync(
    'git',
    ['-c', 'user.name=test', '-c', 'user.email=test@example.com', ...args],
    { cwd, encoding: 'utf8' }
  )

test('--version prints the package version and exits with code 0', () => {
  assert.strictEqual(run(['--version']).trim(), pkg.version)
})

test('-v prints the package version and exits with code 0', () => {
  assert.strictEqual(run(['-v']).trim(), pkg.version)
})

test('default command ends with a summary line including the elapsed time', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'refactor-imports-'))
  try {
    git(cwd, ['init', '-q'])
    writeFileSync(join(cwd, 'foo.js'), 'export const a = 1\n')
    writeFileSync(join(cwd, 'main.js'), "import { a } from './foo'\nconsole.log(a)\n")
    git(cwd, ['add', '.'])
    git(cwd, ['commit', '-qm', 'init'])
    git(cwd, ['mv', 'foo.js', 'bar.js'])

    const output = execFileSync(process.execPath, [defaultBin, '.'], {
      cwd,
      encoding: 'utf8'
    })

    assert.match(output, /^Refactored imports in 1 files in \d+\.\d s$/m)
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
})
