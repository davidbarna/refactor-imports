const { existsSync } = require('fs')

const GLOB_CHARS = /[*?[\]{}]/

// Returns the part of a path before its first glob segment: 'src/**/*.js' -> 'src'
const getStaticPart = path => {
  const segments = path.split('/')
  const globIndex = segments.findIndex(segment => GLOB_CHARS.test(segment))
  if (globIndex === -1) return path
  return segments.slice(0, globIndex).join('/') || '.'
}

exports.getMissingPaths = paths =>
  paths.filter(path => !existsSync(getStaticPart(path)))
