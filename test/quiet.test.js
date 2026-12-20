const { test, before } = require('node:test')
const assert = require('node:assert/strict')

const stubModule = (path, exports) => {
  const filename = require.resolve(path)
  require.cache[filename] = { id: filename, filename, loaded: true, exports }
}

const spawnCalls = []
const renamed = [{ from: 'src/foo.js', to: 'src/new/foo.js' }]

before(() => {
  stubModule('@s-ui/helpers/cli', {
    spawnList: async (commands, listrOptions, chunks) => {
      spawnCalls.push({ commands, listrOptions, chunks })
      return 0
    }
  })
  stubModule('../lib/utils/git', {
    getRenamedFilesFromGitStatus: async () => renamed
  })
})

const loadLib = () => require('../lib/index.js')

const rendererOf = call => call.listrOptions.renderer

test('quiet hides the per-file output in from-renamed', async t => {
  const { refactorImportsFromRenamedWithGitStatus } = loadLib()
  spawnCalls.length = 0
  t.mock.method(console, 'log', () => {})
  await refactorImportsFromRenamedWithGitStatus('src', { quiet: true })
  assert.equal(spawnCalls.length, 1)
  assert.equal(rendererOf(spawnCalls[0]), 'silent')
})

test('quiet hides the per-file output in in-renamed', async t => {
  const { refactorImportsInRenamedWithGitStatus } = loadLib()
  spawnCalls.length = 0
  t.mock.method(console, 'log', () => {})
  await refactorImportsInRenamedWithGitStatus({ quiet: true })
  assert.equal(spawnCalls.length, 1)
  assert.equal(rendererOf(spawnCalls[0]), 'silent')
})

test('quiet is applied to both steps of the default command', async t => {
  const { refactorImportsWithGitStatus } = loadLib()
  spawnCalls.length = 0
  t.mock.method(console, 'log', () => {})
  await refactorImportsWithGitStatus('src', { quiet: true })
  assert.equal(spawnCalls.length, 2)
  spawnCalls.forEach(call => assert.equal(rendererOf(call), 'silent'))
})

test('per-file output is shown when quiet is not set', async t => {
  const { refactorImportsWithGitStatus } = loadLib()
  spawnCalls.length = 0
  t.mock.method(console, 'log', () => {})
  await refactorImportsWithGitStatus('src')
  assert.equal(spawnCalls.length, 2)
  spawnCalls.forEach(call => assert.equal(rendererOf(call), 'default'))
})

test('quiet still prints the summary header', async t => {
  const { refactorImportsFromRenamedWithGitStatus } = loadLib()
  spawnCalls.length = 0
  const log = t.mock.method(console, 'log', () => {})
  await refactorImportsFromRenamedWithGitStatus('src', { quiet: true })
  const printed = log.mock.calls.map(c => c.arguments[0]).join('\n')
  assert.ok(
    printed.includes('Refactoring all imports pointing to 1 renamed files')
  )
})
