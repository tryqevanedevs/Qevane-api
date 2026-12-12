import { createServer } from 'node:http';
import { timingSafeEqual } from 'node:crypto';
import { buildCapsule, verifyCapsule } from '@qevane/sdk';
const equal=(a,b)=>{const x=Buffer.from(a||''),y=Buffer.from(b||'');return x.length===y.length&&timingSafeEqual(x,y)};
export function createAPI({rpc,archive,token,origin}) {
 let requests=0,failures=0;
 const server=createServer(async(req,res)=>{
 const send=(status,data)=>{res.writeHead(status,{'content-type':'application/json','cache-control':'no-store'});res.end(JSON.stringify(data))};
 if(origin&&req.headers.origin===origin)res.setHeader('access-control-allow-origin',origin);
 requests++;
 try{
 const p=new URL(req.url,'http://localhost').pathname;
 if(req.method==='GET'&&p==='/healthz')return send(200,{status:'ok',mode:'development',chainAuthenticated:false});
 if(req.method==='GET'&&p==='/metrics'){res.writeHead(200,{'content-type':'text/plain; version=0.0.4'});return res.end('qevane_http_requests_total '+requests+'\nqevane_http_failures_total '+failures+'\n')}
 const m=p.match(/^\/v1\/(blocks|capsules)\/(latest|[0-9]{1,16})$/);
 if(m){const n=m[2]==='latest'?'latest':Number(m[2]);if(n!=='latest'&&!Number.isSafeInteger(n))return send(400,{error:'Invalid block'});
 if(req.method==='GET'){const observation=await rpc.block(n);if(m[1]==='blocks')return send(200,{observation,chainAuthenticated:false});const capsule=buildCapsule(observation,{source:'rpc-observation'});return send(200,{capsule,verification:verifyCapsule(capsule)})}
 if(req.method==='POST'&&m[1]==='capsules'){if(!archive||!token)return send(503,{error:'Archive writes disabled'});if(!equal(req.headers.authorization,'Bearer '+token))return send(401,{error:'Unauthorized'});const capsule=buildCapsule(await rpc.block(n),{source:'rpc-observation'});return send(201,{objectId:await archive.store(capsule),capsule})}}
 const id=p.match(/^\/v1\/objects\/([0-9a-f]{64})$/);if(id&&req.method==='GET'&&archive)return send(200,{capsule:await archive.retrieve(id[1])});
 return send(404,{error:'Not found'});
 }catch{failures++;return send(502,{error:'Request or upstream failed'})}
 });
 server.requestTimeout=20000;server.headersTimeout=10000;server.maxHeadersCount=50;return server;
}
