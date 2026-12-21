require('colors')
const { showError } = require('@s-ui/helpers/cli')

class NoRenamedFilesError extends Error {
  constructor() {
    super('No renamed files are staged. Stage your renames with git mv first.')
    this.name = 'NoRenamedFilesError'
  }
}

const showCliError = error => {
  if (error instanceof NoRenamedFilesError) {
    console.log(error.message.yellow)
    process.exit(1)
  }
  showError(error)
}

module.exports = { NoRenamedFilesError, showCliError }
