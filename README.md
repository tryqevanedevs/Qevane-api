# Qevane api

Read-only RPC-backed historical observations, capsule generation and optional archive gateway.

Part of the [Qevane engineering ecosystem](https://github.com/tryqevanedevs), targeting [@Enter_Elysium](https://x.com/Enter_Elysium).

## Local development

```sh
npm install --ignore-scripts
npm test
QEVANE_RPC_URL=http://127.0.0.1:8545 QEVANE_CHAIN_ID=1 npm start
```

## Boundaries

Local development HTTP service. Explicit RPC chain ID required. The endpoint is provider-reported, not independently authenticated. Optional archive writes require a configured bearer token. Production TLS, authentication, rate limiting and chain validation remain deployment work.

[Architecture](docs/ARCHITECTURE.md) · [Security](SECURITY.md) · [Website](https://qevane.com)
