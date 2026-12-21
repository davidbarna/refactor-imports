const git = require('simple-git')

/**
 * Lists the files renamed in the working tree, as reported by `git status`.
 *
 * Runs `git status` in the current working directory via simple-git and
 * extracts its `renamed` entries.
 *
 * @returns {Promise<Array<{ from: string, to: string }>>} Resolves with the
 *   renamed files, where `from` is the previous path and `to` the new one.
 *   Rejects with the error reported by simple-git if `git status` fails.
 */
exports.getRenamedFilesFromGitStatus = async () =>
  new Promise((resolve, reject) => {
    git().status(function(err, summary) {
      err && reject(err)
      resolve(summary.renamed)
    })
  })
