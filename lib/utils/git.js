const git = require('simple-git')

const NOT_A_GIT_REPOSITORY = /not a git repository/i
const NOT_A_GIT_REPOSITORY_MESSAGE =
  'refactor-imports must run inside a git repository'

exports.getRenamedFilesFromGitStatus = async () =>
  new Promise((resolve, reject) => {
    git().status(function(err, summary) {
      if (err) {
        return reject(
          NOT_A_GIT_REPOSITORY.test(err) ? NOT_A_GIT_REPOSITORY_MESSAGE : err
        )
      }
      resolve(summary.renamed)
    })
  })
