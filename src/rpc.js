import { normalizeBlock } from '@qevane/core';
export async function readJSON(response, max=8_000_000) {
 if (!response.ok || !response.body) throw Error('Upstream unavailable');
 const reader=response.body.getReader(); let count=0; const parts=[];
 try { while(true){const {done,value}=await reader.read();if(done)break;count+=value.length;if(count>max){await reader.cancel();throw Error('Upstream response too large')}parts.push(Buffer.from(value));}return JSON.parse(Buffer.concat(parts).toString('utf8'));}finally{reader.releaseLock()}
}
export function rpcClient(url, chainId, transport=fetch) {
 const u=new URL(url);if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.hash)throw Error('Invalid RPC URL');
 if(!Number.isSafeInteger(chainId)||chainId<1)throw Error('Expected chain ID required');
 async function rpc(method,params){const r=await transport(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(10000)});const j=await readJSON(r);if(j.jsonrpc!=='2.0'||j.id!==1||j.error||j.result==null)throw Error('Invalid RPC result');return j.result}
 async function check(){const x=await rpc('eth_chainId',[]);if(typeof x!=='string'||!/^0x[0-9a-f]+$/i.test(x)||BigInt(x)!==BigInt(chainId))throw Error('Chain mismatch')}
 return {async block(n){await check();const b=normalizeBlock(await rpc('eth_getBlockByNumber',[n==='latest'?'latest':'0x'+n.toString(16),false]));if(n!=='latest'&&b.number!==n)throw Error('Block mismatch');return {...b,chainId}}}
}
