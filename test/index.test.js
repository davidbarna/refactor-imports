const { test, beforeEach, afterEach, mock } = require('node:test')
const assert = require('node:assert')

const gitPath = require.resolve('../lib/utils/git')
let renamedFiles = []

require.cache[gitPath] = {
  id: gitPath,
  filename: gitPath,
  loaded: true,
  exports: { getRenamedFilesFromGitStatus: async () => renamedFiles }
}

const {
  refactorImportsWithGitStatus,
  refactorImportsInRenamedWithGitStatus,
  refactorImportsFromRenamedWithGitStatus,
  handleCliError
} = require('../lib/index.js')

const NO_RENAMED_MESSAGE =
  'No renamed files are staged. Stage your renames with git mv first.'

const captureConsole = () => {
  const logs = []
  mock.method(console, 'log', (...args) => logs.push(args.join(' ')))
  return { logs }
}

beforeEach(() => {
  renamedFiles = []
})

afterEach(() => {
  mock.restoreAll()
})

test('refactorImportsWithGitStatus rejects and runs no step when no files are renamed', async () => {
  const { logs } = captureConsole()

  await assert.rejects(refactorImportsWithGitStatus('src'), error => {
    assert.strictEqual(error.message, NO_RENAMED_MESSAGE)
    return true
  })
  assert.deepStrictEqual(logs, [])
})

test('refactorImportsInRenamedWithGitStatus rejects when no files are renamed', async () => {
  const { logs } = captureConsole()

  await assert.rejects(
    refactorImportsInRenamedWithGitStatus(),
    { message: NO_RENAMED_MESSAGE }
  )
  assert.deepStrictEqual(logs, [])
})

test('refactorImportsFromRenamedWithGitStatus rejects when no files are renamed', async () => {
  const { logs } = captureConsole()

  await assert.rejects(
    refactorImportsFromRenamedWithGitStatus('src'),
    { message: NO_RENAMED_MESSAGE }
  )
  assert.deepStrictEqual(logs, [])
})

test('handleCliError shows the no renamed files message as a warning and exits with 1', async () => {
  const warnings = []
  const errors = []
  mock.method(console, 'warn', (msg) => warnings.push(msg))
  mock.method(console, 'error', (msg) => errors.push(msg))
  const exit = mock.method(process, 'exit', code => {
    throw new Error(`exit ${code}`)
  })

  await refactorImportsWithGitStatus('src').catch(handleCliError).catch(
    error => assert.strictEqual(error.message, 'exit 1')
  )

  assert.strictEqual(exit.mock.callCount(), 1)
  assert.strictEqual(exit.mock.calls[0].arguments[0], 1)
  assert.strictEqual(warnings.length, 1)
  assert.ok(warnings[0].includes(NO_RENAMED_MESSAGE))
  assert.deepStrictEqual(errors, [])
})
