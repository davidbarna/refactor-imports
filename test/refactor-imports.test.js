const { test } = require('node:test')
const assert = require('assert')
const { execFileSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')

const cli = path.join(__dirname, '..', 'bin', 'refactor-imports.js')

const git = (cwd, args) =>
  execFileSync('git', args, {
    cwd,
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: 'test',
      GIT_AUTHOR_EMAIL: 'test@example.com',
      GIT_COMMITTER_NAME: 'test',
      GIT_COMMITTER_EMAIL: 'test@example.com'
    }
  })

const createRepo = (files, renames) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))
  Object.entries(files).forEach(([file, content]) => {
    fs.mkdirSync(path.dirname(path.join(cwd, file)), { recursive: true })
    fs.writeFileSync(path.join(cwd, file), content)
  })
  git(cwd, ['init', '-q'])
  git(cwd, ['add', '-A'])
  git(cwd, ['commit', '-qm', 'init'])
  renames.forEach(([from, to]) => {
    fs.mkdirSync(path.dirname(path.join(cwd, to)), { recursive: true })
    fs.renameSync(path.join(cwd, from), path.join(cwd, to))
  })
  git(cwd, ['add', '-A'])
  return cwd
}

const runCli = cwd =>
  execFileSync('node', [cli, '.'], { cwd, encoding: 'utf8' })
    .replace(/\u001b\[[0-9;]*m/g, '')
    .trimEnd()
    .split('\n')

const importer = name => `import { a } from './foo'\nconsole.log(a, '${name}')\n`

test('prints the number of files changed at the end of a run', () => {
  const cwd = createRepo(
    {
      'src/foo.js': 'export const a = 1\n',
      'src/user1.js': importer('user1'),
      'src/user2.js': importer('user2'),
      'src/other.js': 'const x = 1\n'
    },
    [['src/foo.js', 'src/new/foo.js']]
  )

  const lines = runCli(cwd)

  assert.strictEqual(lines[lines.length - 1], 'Refactored imports in 2 files')
  assert.match(
    fs.readFileSync(path.join(cwd, 'src/user1.js'), 'utf8'),
    /new\/foo/
  )
})

test('uses the singular form when a single file was changed', () => {
  const cwd = createRepo(
    {
      'src/foo.js': 'export const a = 1\n',
      'src/user1.js': importer('user1'),
      'src/other.js': 'const x = 1\n'
    },
    [['src/foo.js', 'src/new/foo.js']]
  )

  const lines = runCli(cwd)

  assert.strictEqual(lines[lines.length - 1], 'Refactored imports in 1 file')
})

test('reports zero files when nothing needed refactoring', () => {
  const cwd = createRepo(
    {
      'src/foo.js': 'export const a = 1\n',
      'src/other.js': 'const x = 1\n'
    },
    []
  )

  const lines = runCli(cwd)

  assert.strictEqual(lines[lines.length - 1], 'Refactored imports in 0 files')
})
