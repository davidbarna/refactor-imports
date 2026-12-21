const git = require('simple-git')

exports.NO_RENAMED_FILES_MESSAGE =
  'No renamed files staged: stage your renames with git mv first'

exports.getRenamedFilesFromGitStatus = async () =>
  new Promise((resolve, reject) => {
    git().status(function(err, summary) {
      if (err) return reject(err)
      if (!summary.renamed.length)
        return reject(new Error(exports.NO_RENAMED_FILES_MESSAGE))
      resolve(summary.renamed)
    })
  })
