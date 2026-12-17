# codec-driver-kit

在自己电脑上检查一个支付驱动文件能不能跑。不连接线上网关，也不包含已经对接好的通道。

一个驱动是单个 JavaScript 文件：一份 `manifest`，加上五个纯函数。文件只负责组请求、解析响应和验签。网络请求由调用方发出。

上游五个函数：`buildOrderRequest`、`parseOrderResponse`、`buildQueryRequest`、`parseQueryResponse`、`parseCallback`。

老商户方言五个函数：`identifyInbound`、`verifyAndParseInbound`、`formatInboundResponse`、`buildNotifyRequest`、`isNotifyAck`。

签名用传入的 `kit`：`md5`、`sha256`、`hmacSha256`、`qs`。文件里不能写 `import`、`require`、`fetch` 或 `process`。

## 跑演示

需要 Node.js 20 或更新版本。

```bash
node examples/demo.mjs
```

检查单个文件：

```bash
node sandbox-cli/verify.mjs ./examples/upstream-form-md5.driver.js
```

`examples/` 里有三个假例子：表单 MD5、JSON HMAC-SHA256、老商户方言。密钥都是 `demo_key`，地址都是 `upstream.example.com`。

`prompts/generate-driver.md` 可以交给 AI，用来按一份接口说明起草驱动。起草之后仍要用上面的命令在本地跑一遍。

## 真实通道

这个仓库只检查文件形状和一条本地样例。已经在线上跑通的驱动、从文档自动生成驱动的流程，以及生产环境的宿主，不在这里。联系方式见 https://ixnode-pay.github.io/ixnode-platform-overview/ 。换号只改那一页。
