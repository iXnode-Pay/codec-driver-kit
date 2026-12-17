import { readFileSync } from 'node:fs'
import { Script, createContext } from 'node:vm'
import { createKit } from './kit.mjs'

const UPSTREAM = ['buildOrderRequest', 'parseOrderResponse', 'buildQueryRequest', 'parseQueryResponse', 'parseCallback']
const DIALECT = ['identifyInbound', 'verifyAndParseInbound', 'formatInboundResponse', 'buildNotifyRequest', 'isNotifyAck']
const TIMEOUT_MS = 50

export function verifyDriver(filePath) {
  const source = readFileSync(filePath, 'utf8')
  if (source.length > 65536) return fail('文件超过 65536 字节')
  if (/\b(import|require|fetch|process)\b/.test(source)) return fail('驱动不能使用 import、require、fetch 或 process')
  const kind = UPSTREAM.every((name) => source.includes(name))
    ? 'upstream'
    : DIALECT.every((name) => source.includes(name))
      ? 'dialect'
      : null
  if (!kind) return fail('缺少上游或方言所需的五个函数名')

  const sandbox = {
    kit: createKit(),
    module: { exports: {} },
    exports: {},
    URLSearchParams,
    JSON,
    Object,
    Math,
    Number,
    String,
  }
  sandbox.exports = sandbox.module.exports
  createContext(sandbox)
  const script = new Script(`${source}\n;module.exports`, { filename: filePath })
  const driver = script.runInContext(sandbox, { timeout: TIMEOUT_MS })
  const manifest = driver?.manifest
  if (!manifest || typeof manifest.code !== 'string' || !/^[a-z0-9]+(_[a-z0-9]+){2,}$/.test(manifest.code)) {
    return fail('manifest.code 需要小写、至少三段，用下划线分开')
  }
  const names = kind === 'upstream' ? UPSTREAM : DIALECT
  for (const name of names) {
    if (typeof driver[name] !== 'function') return fail(`缺少函数 ${name}`)
  }

  const sample = runSample(kind, driver)
  return { ok: true, kind, code: manifest.code, sample }
}

function runSample(kind, driver) {
  if (kind === 'upstream') {
    const built = driver.buildOrderRequest({
      order: { mchOrderNo: 'M100', amountCents: '10000' },
      creds: { key: 'demo_key' },
      notifyUrl: 'https://notify.example.com/cb',
      kit: createKit(),
    })
    if (!built?.url || !built?.body) throw new Error('buildOrderRequest 需要返回 url 和 body')
    const parsed = driver.parseCallback({
      rawBody: built.body,
      headers: {},
      query: {},
      creds: { key: 'demo_key' },
      kit: createKit(),
    })
    if (parsed?.verified !== true) throw new Error('示例回调没有验过签')
    return { url: built.url, verified: true }
  }
  const identified = driver.identifyInbound({
    method: 'POST',
    path: '/submit',
    query: {},
    headers: {},
    rawBody: 'pid=1001&out_trade_no=M100&money=10.00&sign=demo',
    kit: createKit(),
  })
  if (identified?.action !== 'place_order') throw new Error('identifyInbound 没有认出下单')
  return { action: identified.action, legacyMchNo: identified.legacyMchNo }
}

function fail(message) {
  return { ok: false, message }
}

if (process.argv[1] && process.argv[1].endsWith('verify.mjs')) {
  const file = process.argv[2]
  if (!file) {
    console.error('用法: node sandbox-cli/verify.mjs ./examples/upstream-form-md5.driver.js')
    process.exit(1)
  }
  const result = verifyDriver(file)
  console.log(JSON.stringify(result, null, 2))
  process.exit(result.ok ? 0 : 1)
}
