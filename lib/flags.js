// Local feature flags. Demo only: these are read from environment variables, not from any flag service.

/**
 * refactor_imports_progress_summary: print a one-line summary after each refactoring step.
 * Rolled out to everyone: it now always serves `true`.
 */
const REFACTOR_IMPORTS_PROGRESS_SUMMARY = 'refactor_imports_progress_summary'

const defaults = {
  [REFACTOR_IMPORTS_PROGRESS_SUMMARY]: true
}

exports.REFACTOR_IMPORTS_PROGRESS_SUMMARY = REFACTOR_IMPORTS_PROGRESS_SUMMARY

exports.isEnabled = function isEnabled(name, env = process.env) {
  const value = env[name.toUpperCase()]
  if (value === undefined) return defaults[name] === true
  return value === 'true'
}
