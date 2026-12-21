const git = require('simple-git')
const { createHash } = require('crypto')
const { readFile } = require('fs').promises

exports.getRenamedFilesFromGitStatus = async () =>
  new Promise((resolve, reject) => {
    git().status(function(err, summary) {
      err && reject(err)
      resolve(summary.renamed)
    })
  })

const hashFile = async file => {
  try {
    return createHash('sha1')
      .update(await readFile(file))
      .digest('hex')
  } catch (e) {
    return null
  }
}

exports.getFilesHashes = async () => {
  const output = await new Promise((resolve, reject) => {
    git().raw(
      ['ls-files', '--cached', '--others', '--exclude-standard'],
      (err, out) => (err ? reject(err) : resolve(out))
    )
  })
  const files = output.split('\n').filter(Boolean)
  const hashes = await Promise.all(files.map(hashFile))
  return new Map(files.map((file, i) => [file, hashes[i]]))
}
