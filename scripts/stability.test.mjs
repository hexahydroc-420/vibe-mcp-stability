import {test} from 'node:test';import assert from 'node:assert/strict';import {once} from 'node:events';import {setTimeout as wait} from 'node:timers/promises';
import * as WS from 'ws';
const {ExtensionConnection}=await import('../dist/connection.js');const {RelayServer}=await import('../dist/relay.js');
const uuid='12345678-1234-4234-8234-123456789abc';
async function setup(t,autoPong=true){
 const srv=new WS.WebSocketServer({host:'127.0.0.1',port:0,autoPong});await once(srv,'listening');
 let accepted=0;const sockets=new Set();
 srv.on('connection',ws=>{accepted++;sockets.add(ws);ws.on('close',()=>sockets.delete(ws));ws.on('message',b=>{const msg=JSON.parse(b);if(msg.type==='call_tool')ws.send(JSON.stringify({type:'tool_result',requestId:msg.requestId,data:{content:[{type:'text',text:'fixture'}]}}));});ws.send(JSON.stringify({type:'tools_list',data:[{name:'list_pages',inputSchema:{type:'object'}}]}));});
 const c=new ExtensionConnection(19888,false,{uuid,relayUrl:'ws://127.0.0.1:'+srv.address().port},undefined,500,25);
 c.remoteHeartbeatIntervalMs=40;c.remoteStableMs=150;
 t.after(async()=>{await c.stop();for(const s of sockets)s.terminate();await new Promise(r=>srv.close(r))});
 return {c,srv,sockets,accepted:()=>accepted};
}
async function until(fn,ms=2000){const end=Date.now()+ms;while(Date.now()<end){if(fn())return;await wait(10)}throw Error('condition timeout')}
test('remote protocol heartbeat maintains actual websocket + tool roundtrip',async t=>{let {c,accepted}=await setup(t);await c.start();await until(()=>c.isConnected());await wait(260);assert.equal(accepted(),1);assert.equal(c.getStatus(),'connected');let r=await c.callTool('list_pages',{},500);assert.equal(r.content[0].text,'fixture')});
test('silent websocket detected and reconnect occurs',async t=>{let {c,accepted}=await setup(t,false);await c.start();await until(()=>accepted()>=2);assert(c.remoteReconnectAttempts>=1)});
test('reconnect timer is single flight with exponential delay',async t=>{let {c}=await setup(t);c.lifecycleEpoch=7;c.scheduleReconnect(7);const first=c.reconnectTimer;c.scheduleReconnect(7);assert.equal(c.reconnectTimer,first);assert.equal(c.remoteReconnectAttempts,1);await c.stop();assert.equal(c.reconnectTimer,null)});
test('permanent auth close suppresses reconnect',async t=>{let {c,sockets,accepted}=await setup(t);await c.start();await until(()=>sockets.size===1);[...sockets][0].close(4403,'forbidden');await until(()=>c.getStatus()==='disconnected');await wait(150);assert.equal(accepted(),1);assert.equal(c.getLastClose().permanent,true)});
test('backoff reset only after sustained pong response',async t=>{let {c}=await setup(t);c.remoteReconnectAttempts=4;await c.start();await wait(50);assert.equal(c.remoteReconnectAttempts,4);await until(()=>c.remoteReconnectAttempts===0)});
test('read-only replay; write and unknown tools return unknown outcome',()=>{const calls=[],errors=[];const sess={sessionId:'s',ws:{readyState:1,send:x=>calls.push(JSON.parse(x))}};const m=new Map;for(const [id,name] of [['a','list_pages'],['b','click'],['c','unknown'],['d','fill_form'],['e','research_metadata']])m.set(id,{agentId:'agent',originalRequestId:'req_'+id,forwardMessage:{type:'call_tool',data:{name},requestId:id},sessionId:'s'});const obj={pendingRequests:m,agents:new Map([['agent',{ws:{readyState:1,send:x=>errors.push(JSON.parse(x))}}]]),log(){}};RelayServer.prototype.replayPendingRequests.call(obj,sess);assert.deepEqual(calls.map(x=>x.requestId),['a','e']);assert.deepEqual(errors.map(x=>x.requestId),['req_b','req_c','req_d']);assert.equal(m.size,2);assert(errors.every(e=>e.error.includes('outcome unknown')))});
test('cross-session result cannot complete another pending request',()=>{let forwarded=0;const obj={ensureSessionForSocket:()=>({sessionId:'other'}),log(){},pendingRequests:new Map([['x',{sessionId:'expected',agentId:'a',originalRequestId:'r'}]]),agents:new Map([['a',{ws:{send:()=>forwarded++}}]])};RelayServer.prototype.handleExtensionMessage.call(obj,{}, {type:'tool_result',requestId:'x',data:{}});assert.equal(forwarded,0);assert.equal(obj.pendingRequests.size,1)});


test('late or unknown request results are never broadcast',()=>{let broadcasts=0;const obj={ensureSessionForSocket:()=>({sessionId:'s'}),log(){},pendingRequests:new Map(),broadcastToAgents:()=>broadcasts++};for(const type of ['tool_result','tool_progress','error'])RelayServer.prototype.handleExtensionMessage.call(obj,{}, {type,requestId:'stale',data:{}});assert.equal(broadcasts,0)});
test('local relay diagnostics expose counts only',async()=>{let sent;const obj={log(){},agents:new Map([['a',{ws:{send:s=>sent=JSON.parse(s)}}]]),extensionSessions:new Map([['s',{}]]),pendingRequests:new Map([['p',{lastSentAt:Date.now()-50}]]),buildSessionsList:()=>[]};await RelayServer.prototype.handleAgentMessage.call(obj,'a',{type:'list_sessions',requestId:'r'});assert.equal(sent.relayHealth.agentCount,1);assert.equal(sent.relayHealth.extensionCount,1);assert.equal(sent.relayHealth.pendingCount,1);assert(sent.relayHealth.oldestPendingMs>=0);assert.equal(sent.relayHealth.revision,'relay-stability-r3')});


