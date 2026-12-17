const manifest = {
  code: 'sample_form_md5',
  name: 'Sample form MD5',
  fields: [{ key: 'key', label: 'Key', type: 'secret', required: true }],
}

function buildOrderRequest({ order, creds, notifyUrl, kit }) {
  const params = {
    out_trade_no: order.mchOrderNo,
    amount: order.amountCents,
    notify_url: notifyUrl,
  }
  const body = `${kit.qs(params)}&sign=${kit.md5(`${kit.qs(params)}&key=${creds.key}`)}`
  return { method: 'POST', url: 'https://upstream.example.com/pay', body }
}

function parseOrderResponse({ rawBody }) {
  const payload = JSON.parse(rawBody)
  return { status: payload.status, payData: payload.pay_url }
}

function buildQueryRequest({ order, creds, kit }) {
  const params = { out_trade_no: order.mchOrderNo }
  const body = `${kit.qs(params)}&sign=${kit.md5(`${kit.qs(params)}&key=${creds.key}`)}`
  return { method: 'POST', url: 'https://upstream.example.com/query', body }
}

function parseQueryResponse({ rawBody }) {
  return { status: JSON.parse(rawBody).status }
}

function parseCallback({ rawBody, creds, kit }) {
  const parts = Object.fromEntries(new URLSearchParams(rawBody))
  const sign = parts.sign
  delete parts.sign
  const expected = kit.md5(`${kit.qs(parts)}&key=${creds.key}`)
  return {
    verified: sign === expected,
    mchOrderNo: parts.out_trade_no,
    amountCents: parts.amount,
    ack: 'SUCCESS',
  }
}

module.exports = {
  manifest,
  buildOrderRequest,
  parseOrderResponse,
  buildQueryRequest,
  parseQueryResponse,
  parseCallback,
}
