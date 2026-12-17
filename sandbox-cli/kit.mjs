import { createHash, createHmac } from 'node:crypto'

export function createKit() {
  return {
    md5(value) {
      return createHash('md5').update(String(value)).digest('hex')
    },
    sha256(value) {
      return createHash('sha256').update(String(value)).digest('hex')
    },
    hmacSha256(secret, value) {
      return createHmac('sha256', String(secret)).update(String(value)).digest('hex')
    },
    qs(params) {
      return Object.keys(params)
        .sort()
        .map((key) => `${key}=${params[key]}`)
        .join('&')
    },
  }
}
