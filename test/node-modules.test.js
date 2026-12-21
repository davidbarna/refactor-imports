const { test } = require('node:test')
const assert = require('assert')
const { execFileSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const { join, resolve } = require('path')

const bin = resolve(__dirname, '../bin/refactor-imports.js')

const git = (args, cwd) =>
  execFileSync(
    'git',
    ['-c', 'user.name=test', '-c', 'user.email=test@test.com', ...args],
    { cwd, stdio: 'ignore' }
  )

// Creates a git repo where src/a.js has been renamed to src/b.js (staged),
// with an importer in src and dependencies inside node_modules folders.
const createRepo = () => {
  const repo = fs.mkdtempSync(join(os.tmpdir(), 'refactor-imports-'))
  const write = (file, content) => {
    fs.mkdirSync(join(repo, file, '..'), { recursive: true })
    fs.writeFileSync(join(repo, file), content)
  }
  git(['init', '-q'], repo)
  write('src/a.js', 'export const a = 1\n')
  write('src/user.js', "import { a } from './a'\n")
  write('node_modules/pkg/index.js', "import { a } from '../../src/a'\n")
  write('src/node_modules/nested/index.js', "import { a } from '../../a'\n")
  git(['add', '.'], repo)
  git(['commit', '-qm', 'init'], repo)
  git(['mv', 'src/a.js', 'src/b.js'], repo)
  return {
    repo,
    read: file => fs.readFileSync(join(repo, file), 'utf8'),
    cleanup: () => fs.rmSync(repo, { recursive: true, force: true })
  }
}

const runCli = (repo, args) =>
  execFileSync(process.execPath, [bin, ...args], { cwd: repo, stdio: 'pipe' })

const withRepo = (fn) => async () => {
  const sandbox = createRepo()
  try {
    await fn(sandbox)
  } finally {
    sandbox.cleanup()
  }
}

test(
  'default command skips node_modules folders',
  withRepo(({ repo, read }) => {
    runCli(repo, ['.'])

    assert.ok(read('src/user.js').includes('./b'))
    assert.ok(read('node_modules/pkg/index.js').includes('../../src/a'))
    assert.ok(read('src/node_modules/nested/index.js').includes('../../a'))
  })
)

test(
  'default command refactors node_modules folders with --include-node-modules',
  withRepo(({ repo, read }) => {
    runCli(repo, ['.', '--include-node-modules'])

    assert.ok(read('src/user.js').includes('./b'))
    assert.ok(read('node_modules/pkg/index.js').includes('../../src/b'))
    assert.ok(read('src/node_modules/nested/index.js').includes('../../b'))
  })
)

test(
  'from-renamed command skips node_modules folders',
  withRepo(({ repo, read }) => {
    runCli(repo, ['from-renamed', '.'])

    assert.ok(read('src/user.js').includes('./b'))
    assert.ok(read('node_modules/pkg/index.js').includes('../../src/a'))
  })
)

test(
  'from-renamed command refactors node_modules folders with --include-node-modules',
  withRepo(({ repo, read }) => {
    runCli(repo, ['from-renamed', '.', '--include-node-modules'])

    assert.ok(read('src/user.js').includes('./b'))
    assert.ok(read('node_modules/pkg/index.js').includes('../../src/b'))
  })
)
