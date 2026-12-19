const { test } = require('node:test')
const assert = require('node:assert')
const simpleGitPath = require.resolve('simple-git')

const mockSimpleGit = result => {
  require.cache[simpleGitPath] = {
    id: simpleGitPath,
    filename: simpleGitPath,
    loaded: true,
    exports: () => ({
      status: callback => setImmediate(() => callback(...result))
    })
  }
  delete require.cache[require.resolve('../lib/utils/git')]
  return require('../lib/utils/git')
}

test('getRenamedFilesFromGitStatus resolves renamed files', async () => {
  const renamed = [{ from: 'a.js', to: 'b.js' }]
  const { getRenamedFilesFromGitStatus } = mockSimpleGit([null, { renamed }])
  assert.deepStrictEqual(await getRenamedFilesFromGitStatus(), renamed)
})

test('getRenamedFilesFromGitStatus rejects with the git error', async () => {
  const error = new Error('not a git repository')
  const { getRenamedFilesFromGitStatus } = mockSimpleGit([error])
  await assert.rejects(getRenamedFilesFromGitStatus(), error)
})
