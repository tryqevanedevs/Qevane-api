import { createAPI } from './server.js';
import { rpcClient } from './rpc.js';
import { ArchiveClient } from '@qevane/sdk';
const e=process.env;
const rpc=rpcClient(e.QEVANE_RPC_URL,Number(e.QEVANE_CHAIN_ID));
const server=createAPI({rpc,archive:e.QEVANE_ARCHIVE_URL?new ArchiveClient(e.QEVANE_ARCHIVE_URL):undefined,token:e.QEVANE_WRITE_TOKEN,origin:e.QEVANE_CORS_ORIGIN});
server.listen(Number(e.PORT||8787),e.HOST||'127.0.0.1');
for(const sig of ['SIGTERM','SIGINT'])process.on(sig,()=>server.close());
