const git = require('simple-git')

/**
 * Lists the files renamed in the current git working directory, as reported by
 * `git status` through simple-git.
 *
 * The git command runs in the process's current working directory.
 *
 * @returns {Promise<Array>} Resolves with `summary.renamed` from simple-git's
 * status summary: one entry per renamed file, describing its original and new
 * paths. Resolves with an empty array when there are no renames.
 * @throws {Error} Rejects with the error reported by simple-git when the
 * status command fails (for example, when the directory is not a git repository).
 */
exports.getRenamedFilesFromGitStatus = async () =>
  new Promise((resolve, reject) => {
    git().status(function(err, summary) {
      err && reject(err)
      resolve(summary.renamed)
    })
  })
