const { test } = require('node:test')
const assert = require('assert')
const { execFileSync } = require('child_process')
const { mkdirSync, mkdtempSync, rmSync, writeFileSync } = require('fs')
const { tmpdir } = require('os')
const { join, resolve } = require('path')
const pkg = require('../package.json')

const bin = resolve(__dirname, '../bin/refactor-imports.js')

const run = (args, options = {}) =>
  execFileSync(process.execPath, [bin, ...args], { encoding: 'utf8', ...options })

const git = (cwd, args) =>
  execFileSync(
    'git',
    ['-c', 'user.name=test', '-c', 'user.email=test@example.com', ...args],
    { cwd, stdio: 'ignore' }
  )

// Creates a git repository where src/foo.js has been renamed to src/new/foo.js
const withRenamedFileRepo = fn => {
  const cwd = mkdtempSync(join(tmpdir(), 'refactor-imports-'))
  try {
    mkdirSync(join(cwd, 'src'))
    writeFileSync(join(cwd, 'src/foo.js'), "import baz from './baz'\nexport const foo = baz\n")
    writeFileSync(join(cwd, 'src/baz.js'), 'export default 1\n')
    writeFileSync(join(cwd, 'src/bar.js'), "import foo from './foo'\nexport * from './foo'\n")
    git(cwd, ['init', '-q'])
    git(cwd, ['add', '-A'])
    git(cwd, ['commit', '-q', '-m', 'init'])
    mkdirSync(join(cwd, 'src/new'))
    git(cwd, ['mv', 'src/foo.js', 'src/new/foo.js'])
    fn(cwd)
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}

test('--version prints the package version and exits with code 0', () => {
  assert.strictEqual(run(['--version']).trim(), pkg.version)
})

test('-v prints the package version and exits with code 0', () => {
  assert.strictEqual(run(['-v']).trim(), pkg.version)
})

test('--json prints the changed files and the imports rewritten in each', () => {
  withRenamedFileRepo(cwd => {
    const result = JSON.parse(run(['--json', 'src'], { cwd }))
    assert.deepStrictEqual(result, {
      files: [
        { path: 'src/bar.js', importsRewritten: 2 },
        { path: 'src/new/foo.js', importsRewritten: 1 }
      ]
    })
  })
})

test('--json is accepted after the paths', () => {
  withRenamedFileRepo(cwd => {
    const result = JSON.parse(run(['src', '--json'], { cwd }))
    assert.strictEqual(result.files.length, 2)
  })
})

test('--json prints only the JSON object', () => {
  withRenamedFileRepo(cwd => {
    const stdout = run(['--json', 'src'], { cwd })
    assert.strictEqual(stdout.trim().split('\n').length, 1)
    assert.doesNotThrow(() => JSON.parse(stdout))
  })
})

test('the default output is not JSON', () => {
  withRenamedFileRepo(cwd => {
    const stdout = run(['src'], { cwd })
    assert.match(stdout, /Refactoring imports in 1 renamed files/)
    assert.throws(() => JSON.parse(stdout))
  })
})

test('--json from-renamed only reports the files pointing to renamed files', () => {
  withRenamedFileRepo(cwd => {
    const result = JSON.parse(run(['from-renamed', 'src', '--json'], { cwd }))
    assert.deepStrictEqual(result, {
      files: [{ path: 'src/bar.js', importsRewritten: 2 }]
    })
  })
})

test('--json in-renamed only reports the imports rewritten in renamed files', () => {
  withRenamedFileRepo(cwd => {
    const result = JSON.parse(run(['in-renamed', '--json'], { cwd }))
    assert.deepStrictEqual(result, {
      files: [{ path: 'src/new/foo.js', importsRewritten: 1 }]
    })
  })
})

test('--json reports no files when there are no renamed files', () => {
  withRenamedFileRepo(cwd => {
    git(cwd, ['commit', '-q', '-m', 'rename'])
    const result = JSON.parse(run(['--json', 'src'], { cwd }))
    assert.deepStrictEqual(result, { files: [] })
  })
})
