const test = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const jscodeshift = require('jscodeshift')
const defaultParser = require('../lib/parsers/default')

const j = jscodeshift.withParser(defaultParser)

const runTransform = (transform, file, source, options) => {
  const reportDir = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-test-'))
  const reportPath = path.join(reportDir, 'report.jsonl')
  fs.writeFileSync(reportPath, '')
  try {
    const output = transform(
      { path: file, source },
      { jscodeshift: j, j, stats: () => {} },
      { ...options, reportPath }
    )
    const report = fs
      .readFileSync(reportPath, 'utf8')
      .split('\n')
      .filter(Boolean)
      .map(line => JSON.parse(line))
    return { output, report }
  } finally {
    fs.rmSync(reportDir, { recursive: true, force: true })
  }
}

const srcDir = path.resolve('src')

test('import-relative transform reports the relative imports it rewrote', () => {
  const transform = require('../lib/transformers/import-relative-transform').default
  const { output, report } = runTransform(
    transform,
    path.join(srcDir, 'new', 'foo.js'),
    "import bar from './bar'\nimport lodash from 'lodash'\n",
    { prevFilePath: path.join(srcDir, 'foo.js') }
  )
  assert.ok(output.includes('"../bar"'))
  assert.deepStrictEqual(report, [{ file: path.join(srcDir, 'new', 'foo.js'), count: 1 }])
})

test('import-declaration transform reports the imports pointing to renamed files', () => {
  const transform = require('../lib/transformers/import-declaration-transform').default
  const { output, report } = runTransform(
    transform,
    path.join(srcDir, 'other.js'),
    "import a from './foo'\nimport b from './foo'\nimport c from './bar'\n",
    {
      prevFilePath: path.join(srcDir, 'foo.js'),
      nextFilePath: path.join(srcDir, 'new', 'foo.js')
    }
  )
  assert.ok(output.includes('"./new/foo"'))
  assert.deepStrictEqual(report, [{ file: path.join(srcDir, 'other.js'), count: 2 }])
})

test('transforms report nothing when they do not change the file', () => {
  const transform = require('../lib/transformers/import-declaration-transform').default
  const { report } = runTransform(
    transform,
    path.join(srcDir, 'other.js'),
    "import c from './bar'\n",
    {
      prevFilePath: path.join(srcDir, 'foo.js'),
      nextFilePath: path.join(srcDir, 'new', 'foo.js')
    }
  )
  assert.deepStrictEqual(report, [])
})
