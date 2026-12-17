const manifest = {
  code: 'sample_epay_compat',
  name: 'Sample legacy dialect',
  fields: [{ key: 'key', label: 'Key', type: 'secret', required: true }],
}

function identifyInbound({ path, rawBody }) {
  if (path !== '/submit') return null
  const parts = Object.fromEntries(new URLSearchParams(rawBody))
  if (!parts.pid || !parts.out_trade_no) return null
  return { action: 'place_order', legacyMchNo: parts.pid }
}

function verifyAndParseInbound({ rawBody, creds, kit }) {
  const parts = Object.fromEntries(new URLSearchParams(rawBody))
  const sign = parts.sign
  delete parts.sign
  const expected = kit.md5(`${kit.qs(parts)}&key=${creds.key}`)
  if (sign !== expected) return { ok: false }
  return {
    ok: true,
    mchOrderNo: parts.out_trade_no,
    amountCents: String(Math.round(Number(parts.money) * 100)),
  }
}

function formatInboundResponse({ payUrl }) {
  return { status: 302, location: payUrl }
}

function buildNotifyRequest({ order, creds, kit }) {
  const params = { out_trade_no: order.mchOrderNo, trade_status: 'TRADE_SUCCESS' }
  params.sign = kit.md5(`${kit.qs(params)}&key=${creds.key}`)
  return { method: 'POST', body: kit.qs(params) }
}

function isNotifyAck({ rawBody }) {
  return rawBody.trim().toLowerCase() === 'success'
}

module.exports = {
  manifest,
  identifyInbound,
  verifyAndParseInbound,
  formatInboundResponse,
  buildNotifyRequest,
  isNotifyAck,
}
