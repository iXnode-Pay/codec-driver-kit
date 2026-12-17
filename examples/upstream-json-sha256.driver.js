const manifest = {
  code: 'sample_json_sha256',
  name: 'Sample JSON SHA256',
  fields: [{ key: 'key', label: 'Key', type: 'secret', required: true }],
}

function buildOrderRequest({ order, creds, notifyUrl, kit }) {
  const payload = {
    out_trade_no: order.mchOrderNo,
    amount: order.amountCents,
    notify_url: notifyUrl,
  }
  payload.sign = kit.hmacSha256(creds.key, JSON.stringify({
    amount: payload.amount,
    notify_url: payload.notify_url,
    out_trade_no: payload.out_trade_no,
  }))
  return { method: 'POST', url: 'https://upstream.example.com/json', body: JSON.stringify(payload) }
}

function parseOrderResponse({ rawBody }) {
  return { status: JSON.parse(rawBody).status }
}

function buildQueryRequest({ order, creds, kit }) {
  const payload = { out_trade_no: order.mchOrderNo }
  payload.sign = kit.hmacSha256(creds.key, payload.out_trade_no)
  return { method: 'POST', url: 'https://upstream.example.com/json/query', body: JSON.stringify(payload) }
}

function parseQueryResponse({ rawBody }) {
  return { status: JSON.parse(rawBody).status }
}

function parseCallback({ rawBody, creds, kit }) {
  const payload = JSON.parse(rawBody)
  const expected = kit.hmacSha256(creds.key, JSON.stringify({
    amount: payload.amount,
    notify_url: payload.notify_url,
    out_trade_no: payload.out_trade_no,
  }))
  return { verified: payload.sign === expected, mchOrderNo: payload.out_trade_no, ack: '{"code":0}' }
}

module.exports = {
  manifest,
  buildOrderRequest,
  parseOrderResponse,
  buildQueryRequest,
  parseQueryResponse,
  parseCallback,
}
