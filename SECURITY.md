# Security

This repository checks driver files on your own machine. It does not connect to a live gateway.

- Examples use fake field names and the secret `demo_key`. Do not reuse them.
- The checker runs driver code in `node:vm` with a 50ms limit and without `fetch`, `fs`, or `process`. It is a local aid, not a production sandbox.
- Do not send live merchant secrets when reporting a problem with the sample checker.
