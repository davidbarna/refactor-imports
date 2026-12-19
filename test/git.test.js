const assert = require('node:assert')
const { test } = require('node:test')

// Loads lib/utils/git.js with simple-git replaced by a fake whose status()
// behaves like the real one: it reports the outcome asynchronously.
const loadGitUtils = status => {
  const gitUtilsPath = require.resolve('../lib/utils/git')
  const simpleGitPath = require.resolve('simple-git')
  const originalGit = require.cache[simpleGitPath]
  const originalGitUtils = require.cache[gitUtilsPath]
  require.cache[simpleGitPath] = {
    id: simpleGitPath,
    filename: simpleGitPath,
    loaded: true,
    exports: () => ({ status: callback => setImmediate(() => status(callback)) })
  }
  delete require.cache[gitUtilsPath]
  try {
    return require(gitUtilsPath)
  } finally {
    require.cache[simpleGitPath] = originalGit
    require.cache[gitUtilsPath] = originalGitUtils
  }
}

test('rejects with the git error when git status fails', async () => {
  const gitError = new Error('not a git repository')
  const { getRenamedFilesFromGitStatus } = loadGitUtils(callback =>
    callback(gitError, null)
  )

  await assert.rejects(getRenamedFilesFromGitStatus(), gitError)
})

test('resolves with the renamed files when git status succeeds', async () => {
  const renamed = [{ from: 'src/foo.js', to: 'src/bar.js' }]
  const { getRenamedFilesFromGitStatus } = loadGitUtils(callback =>
    callback(null, { renamed })
  )

  assert.deepStrictEqual(await getRenamedFilesFromGitStatus(), renamed)
})
