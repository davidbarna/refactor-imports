require('colors')
const { showError } = require('@s-ui/helpers/cli')
const { NoRenamedFilesError } = require('./git')

exports.handleCliError = error => {
  if (error instanceof NoRenamedFilesError) {
    console.log(error.message.yellow)
    process.exit(1)
  }
  showError(error)
}
