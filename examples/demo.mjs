import { verifyDriver } from '../sandbox-cli/verify.mjs'

const files = [
  'examples/upstream-form-md5.driver.js',
  'examples/upstream-json-sha256.driver.js',
  'examples/dialect-epay-compat.driver.js',
]
const results = files.map((file) => ({ file, ...verifyDriver(file) }))
console.log(JSON.stringify(results, null, 2))
process.exit(results.every((item) => item.ok) ? 0 : 1)
