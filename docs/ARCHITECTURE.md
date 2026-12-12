# API

GET /healthz is liveness only. GET /v1/blocks/:height and GET /v1/capsules/:height acquire chain-ID checked observations and generate State Capsule v1 using the pinned SDK and Core. POST /v1/capsules/:height archives an observation when a write token is configured. GET /v1/objects/:id reads the archive. `/metrics` exposes request counters. `latest` is not finality. Configure the actual RPC and chain ID; no network endpoint is assumed.
