const test = require('node:test')
const assert = require('node:assert')
const path = require('path')
const { mergeReports, printSummary } = require('../lib/utils/summary')

const captureLogs = fn => {
  const logs = []
  const log = console.log
  console.log = (...args) => logs.push(args.join(' '))
  try {
    fn()
  } finally {
    console.log = log
  }
  return logs
}

const rel = file => path.relative(process.cwd(), file)

test('prints a message when no imports changed', () => {
  assert.deepStrictEqual(captureLogs(() => printSummary([])), [
    'No imports needed changing'
  ])
})

test('prints one line per file and a total', () => {
  const changes = [
    { file: path.resolve('src/a.js'), count: 3 },
    { file: path.resolve('src/b.js'), count: 4 }
  ]
  assert.deepStrictEqual(captureLogs(() => printSummary(changes)), [
    `  ${rel(path.resolve('src/a.js'))}: 3 imports`,
    `  ${rel(path.resolve('src/b.js'))}: 4 imports`,
    'Refactored 7 imports in 2 files'
  ])
})

test('uses singular forms for one import in one file', () => {
  const changes = [{ file: path.resolve('src/a.js'), count: 1 }]
  assert.deepStrictEqual(captureLogs(() => printSummary(changes)), [
    `  ${rel(path.resolve('src/a.js'))}: 1 import`,
    'Refactored 1 import in 1 file'
  ])
})

test('merges reports summing the imports changed per file', () => {
  const a = path.resolve('src/a.js')
  const b = path.resolve('src/b.js')
  assert.deepStrictEqual(
    mergeReports([{ file: b, count: 1 }, { file: a, count: 2 }], [{ file: a, count: 3 }]),
    [{ file: a, count: 5 }, { file: b, count: 1 }]
  )
})
