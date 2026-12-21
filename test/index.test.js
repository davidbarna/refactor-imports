const { afterEach, describe, it } = require('node:test')
const assert = require('node:assert')

const gitModulePath = require.resolve('../lib/utils/git')
const cliModulePath = require.resolve('@s-ui/helpers/cli')
const libModulePath = require.resolve('../lib/index.js')
const originalCache = {
  git: require.cache[gitModulePath],
  cli: require.cache[cliModulePath],
  lib: require.cache[libModulePath]
}

const loadLibWithRenamedFiles = renamed => {
  const spawned = []
  const stub = exports => ({ id: '', filename: '', loaded: true, exports })
  require.cache[gitModulePath] = stub({
    getRenamedFilesFromGitStatus: async () => renamed
  })
  require.cache[cliModulePath] = stub({
    spawnList: (...args) => {
      spawned.push(args)
      return Promise.resolve()
    }
  })
  delete require.cache[libModulePath]
  return { lib: require('../lib/index.js'), spawned }
}

afterEach(() => {
  const restore = (modulePath, entry) =>
    entry ? (require.cache[modulePath] = entry) : delete require.cache[modulePath]
  restore(gitModulePath, originalCache.git)
  restore(cliModulePath, originalCache.cli)
  restore(libModulePath, originalCache.lib)
})

describe('when no renamed files are staged', () => {
  const { NoRenamedFilesError } = require('../lib/utils/errors')

  it('refactorImportsWithGitStatus rejects and runs no refactoring', async () => {
    const { lib, spawned } = loadLibWithRenamedFiles([])
    await assert.rejects(lib.refactorImportsWithGitStatus('src'), NoRenamedFilesError)
    assert.strictEqual(spawned.length, 0)
  })

  it('refactorImportsFromRenamedWithGitStatus rejects and runs no refactoring', async () => {
    const { lib, spawned } = loadLibWithRenamedFiles([])
    await assert.rejects(lib.refactorImportsFromRenamedWithGitStatus('src'), NoRenamedFilesError)
    assert.strictEqual(spawned.length, 0)
  })

  it('refactorImportsInRenamedWithGitStatus rejects and runs no refactoring', async () => {
    const { lib, spawned } = loadLibWithRenamedFiles([])
    await assert.rejects(lib.refactorImportsInRenamedWithGitStatus(), NoRenamedFilesError)
    assert.strictEqual(spawned.length, 0)
  })
})

describe('when renamed files are staged', () => {
  it('runs the refactoring commands for them', async () => {
    const { lib, spawned } = loadLibWithRenamedFiles([{ from: 'src/a.js', to: 'src/b.js' }])
    await lib.refactorImportsInRenamedWithGitStatus()
    assert.strictEqual(spawned.length, 1)
    assert.strictEqual(spawned[0][0].length, 1)
  })
})
