const { test } = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { execFileSync } = require('child_process')
const { refactorImportsWithGitStatus } = require('../lib/index.js')

const git = (...args) => execFileSync('git', args, { stdio: 'ignore' })

test('refactors imports in renamed files and in files pointing to them', async () => {
  const cwd = process.cwd()
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))
  try {
    process.chdir(repo)
    git('init', '-q')
    git('config', 'user.email', 'test@example.com')
    git('config', 'user.name', 'test')
    fs.mkdirSync('src/sub', { recursive: true })
    fs.writeFileSync('src/foo.js', "import bar from './bar'\nexport default () => bar\n")
    fs.writeFileSync('src/bar.js', 'export default 1\n')
    fs.writeFileSync('src/user.js', "import foo from './foo'\nconsole.log(foo)\n")
    git('add', '-A')
    git('commit', '-qm', 'init')
    git('mv', 'src/foo.js', 'src/sub/foo.js')

    await refactorImportsWithGitStatus('src')

    assert.strictEqual(
      fs.readFileSync('src/sub/foo.js', 'utf8'),
      'import bar from "../bar"\nexport default () => bar\n'
    )
    assert.strictEqual(
      fs.readFileSync('src/user.js', 'utf8'),
      'import foo from "./sub/foo"\nconsole.log(foo)\n'
    )
  } finally {
    process.chdir(cwd)
    fs.rmSync(repo, { recursive: true, force: true })
  }
})
