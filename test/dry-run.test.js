const { test } = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { getImportInRenamedChanges } = require('../lib/utils/dry-run')

const setupRenamedFile = source => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))
  fs.mkdirSync(path.join(root, 'a'))
  fs.mkdirSync(path.join(root, 'b'))
  const prevFile = path.join(root, 'a', 'foo.js')
  const nextFile = path.join(root, 'b', 'foo.js')
  fs.writeFileSync(prevFile, source)
  fs.writeFileSync(nextFile, source)
  return { prevFile, nextFile }
}

test('reports relative imports that point to a different path', () => {
  const { prevFile, nextFile } = setupRenamedFile(
    "import bar from './bar'\nimport baz from 'external'\n"
  )

  assert.deepStrictEqual(getImportInRenamedChanges(prevFile, nextFile), [
    { from: './bar', to: '../a/bar' }
  ])
})

test('reports nothing when no import would change', () => {
  const { prevFile, nextFile } = setupRenamedFile(
    "import baz from 'external'\nconst x = 1\n"
  )

  assert.deepStrictEqual(getImportInRenamedChanges(prevFile, nextFile), [])
})

test('does not write the renamed file', () => {
  const source = "import bar from './bar'\n"
  const { prevFile, nextFile } = setupRenamedFile(source)

  getImportInRenamedChanges(prevFile, nextFile)

  assert.strictEqual(fs.readFileSync(nextFile, 'utf8'), source)
})
