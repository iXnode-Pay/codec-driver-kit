# 写一个脱敏驱动

根据下面的接口说明，写一个 Node.js 单文件驱动。不要编造未给出的字段，不要写入真实域名、商户号或密钥。

要求：

- 使用 `module.exports`。
- `manifest.code` 为小写，至少三段，用下划线分开。`fields` 只声明对方需要填写的密钥名。
- 上游驱动实现这五个函数：`buildOrderRequest`、`parseOrderResponse`、`buildQueryRequest`、`parseQueryResponse`、`parseCallback`。
- 老商户方言实现这五个函数：`identifyInbound`、`verifyAndParseInbound`、`formatInboundResponse`、`buildNotifyRequest`、`isNotifyAck`。
- 签名只用参数 `kit` 里的 `md5`、`sha256`、`hmacSha256`、`qs`。
- 不要 `import`、`require`、`fetch`、`process`。函数里不要发网络请求，只返回要发出的 `url`、`method` 和 `body`。
- 请求地址使用文档里的路径；主机名写成 `https://upstream.example.com`。

接口说明贴在这里：
