const { statSync } = require('fs')
const { join, resolve } = require('path')
const glob = require('glob')

const isDirectory = (pattern, cwd) => {
  try {
    return statSync(resolve(cwd, pattern)).isDirectory()
  } catch (e) {
    return false
  }
}

const getMatchedFiles = (pattern, cwd) => {
  const target = isDirectory(pattern, cwd) ? join(pattern, '**', '*') : pattern
  return glob.sync(target, { cwd, nodir: true })
}

/**
 * Returns the given folder or glob patterns that match no files
 */
exports.getUnmatchedPatterns = (patterns, cwd = process.cwd()) =>
  patterns.filter(pattern => getMatchedFiles(pattern, cwd).length === 0)
