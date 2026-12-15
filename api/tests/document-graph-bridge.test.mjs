import test from 'node:test';import assert from 'node:assert/strict';import {createConnection} from 'node:net';
import {ensureDocumentGraphBridge,closeDocumentGraphBridge,verifyDocumentThroughBridge} from '../scripts/document-graph-bridge.mjs';
test('local proof pipe never exports Graph credentials or accepts arbitrary Graph operations',{skip:process.platform!=='win32'},async()=>{
 let calls=0;await ensureDocumentGraphBridge(async()=>{calls++;return {format:'synthetic-proof',sha256:'a'.repeat(64)};});
 try{
  const proof=await verifyDocumentThroughBridge();assert.equal(proof.sha256,'a'.repeat(64));assert.equal(calls,1);
  const rejected=await new Promise((resolve,reject)=>{const socket=createConnection('\\\\.\\pipe\\pai-document-graph-97858b65-5bd7-46f0-947f-b23b1812ed1a');let text='';socket.setEncoding('utf8');socket.once('connect',()=>socket.write('{"action":"verify-owned-document","url":"https://arbitrary.invalid"}\n'));socket.on('data',part=>text+=part);socket.on('error',reject);socket.on('end',()=>resolve(JSON.parse(text)));});
  assert.equal(rejected.status,'FAILED');assert.equal(calls,1);assert.equal(JSON.stringify(proof).includes('access_token'),false);
 }finally{await closeDocumentGraphBridge();}
});
