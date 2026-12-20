const git = require('simple-git')

class NoRenamedFilesError extends Error {
  constructor() {
    super('No renamed files are staged. Stage your renames with git mv first.')
    this.name = 'NoRenamedFilesError'
  }
}

exports.NoRenamedFilesError = NoRenamedFilesError

exports.getRenamedFilesFromGitStatus = async () =>
  new Promise((resolve, reject) => {
    git().status(function(err, summary) {
      err && reject(err)
      resolve(summary.renamed)
    })
  })
