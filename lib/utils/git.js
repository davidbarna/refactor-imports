const git = require('simple-git')

exports.getRenamedFilesFromGitStatus = async () =>
  new Promise((resolve, reject) => {
    git().status(function(err, summary) {
      if (err) return reject('refactor-imports must run inside a git repository')
      resolve(summary.renamed)
    })
  })
