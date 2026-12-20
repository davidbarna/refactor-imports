const git = require('simple-git')

const unquoteGitPath = path =>
  path.replace(/^"(.*)"$/, (_, quoted) => quoted.replace(/\\(.)/g, '$1'))

exports.getRenamedFilesFromGitStatus = async () =>
  new Promise((resolve, reject) => {
    git().status(function(err, summary) {
      err && reject(err)
      resolve(
        summary.renamed.map(({ from, to }) => ({
          from: unquoteGitPath(from),
          to: unquoteGitPath(to)
        }))
      )
    })
  })
