import {test} from 'node:test';import assert from 'node:assert/strict';import {once} from 'node:events';import {setTimeout as wait} from 'node:timers/promises';import net from 'node:net';
import * as WS from 'ws';
async function free(){let s=net.createServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));let p=s.address().port;await new Promise(r=>s.close(r));return p}
const a=await free();let e=await free();while(e===a)e=await free();process.env.VIBE_MCP_AGENT_PORT=String(a);process.env.VIBE_MCP_EXTENSION_PORT=String(e);
const {RelayServer}=await import('../dist/relay.js');
const tools=[{name:'list_pages',description:'fixture',inputSchema:{type:'object'}},{name:'click',description:'fixture',inputSchema:{type:'object'}}];
async function until(fn,ms=2500){const end=Date.now()+ms;while(Date.now()<end){let v=fn();if(v)return v;await wait(10)}throw Error('condition timeout')}
test('real relay, two agents, extension replacement, read-only replay and result isolation',async t=>{
 const relay=new RelayServer(false),sockets=[],messages=new Map();
 await relay.startExtensionServer();await relay.startAgentServer();
 t.after(async()=>{for(const s of relay.extensionSessions.values())relay.stopToolsSyncLoop(s);for(const s of sockets)s.terminate();await Promise.all([new Promise(r=>relay.agentWss.close(r)),new Promise(r=>relay.extensionWss.close(r))])});
 async function connect(port){const s=new WS.WebSocket('ws://127.0.0.1:'+port);sockets.push(s);messages.set(s,[]);s.on('message',b=>messages.get(s).push(JSON.parse(b)));await once(s,'open');return s}
 const send=(s,m)=>s.send(JSON.stringify(m)),find=(s,p)=>messages.get(s).find(p);
 async function extension(){let s=await connect(e);s.on('message',b=>{let m=JSON.parse(b);if(m.type==='list_tools')send(s,{type:'tools_list',requestId:m.requestId,data:tools,sessionId:'fixture'});});send(s,{type:'connected',sessionId:'fixture'});return s}
 for (const port of [a,e]) {
  await new Promise((resolve,reject)=>{const denied=new WS.WebSocket('ws://127.0.0.1:'+port,{origin:'https://untrusted.example'});denied.once('open',()=>{denied.close();reject(new Error('Unexpected web-origin access'))});denied.once('unexpected-response',(_req,res)=>{res.resume();assert.equal(res.statusCode,401);denied.terminate();resolve()});denied.on('error',()=>{});});
 }
 let x=await extension();await until(()=>relay.extensionSessions.get('fixture')?.tools.length===2);
 let agent=await connect(a),other=await connect(a);
 send(agent,{type:'call_tool',requestId:'read',data:{name:'list_pages',arguments:{},sessionId:'fixture'}});
 send(agent,{type:'call_tool',requestId:'write',data:{name:'click',arguments:{},sessionId:'fixture'}});
 let q=await until(()=>find(x,m=>m.type==='call_tool'&&m.data.name==='list_pages')),w=await until(()=>find(x,m=>m.type==='call_tool'&&m.data.name==='click'));
 assert.equal(relay.pendingRequests.size,2);
 send(agent,{type:'list_sessions',requestId:'diag'});let d=await until(()=>find(agent,m=>m.requestId==='diag'));assert.equal(d.relayHealth.pendingCount,2);assert.equal(d.relayHealth.agentCount,2);
 let replacement=await extension();await until(()=>find(replacement,m=>m.type==='call_tool'&&m.requestId===q.requestId));
 let result=await until(()=>find(agent,m=>m.requestId==='write'));assert(result.error.includes('outcome unknown'));
 assert(!find(replacement,m=>m.type==='call_tool'&&m.requestId===w.requestId));
 send(replacement,{type:'tool_result',requestId:q.requestId,data:{content:[{text:'read ok',type:'text'}]},sessionId:'fixture'});
 let read=await until(()=>find(agent,m=>m.requestId==='read'));assert.equal(read.data.content[0].text,'read ok');
 send(replacement,{type:'tool_result',requestId:w.requestId,data:{content:[{text:'late write output',type:'text'}]},sessionId:'fixture'});await wait(100);
 assert(!find(other,m=>m.type==='tool_result'));assert.equal(relay.pendingRequests.size,0);
});


