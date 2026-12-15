import {createServer,createConnection} from 'node:net';
const pipe='\\\\.\\pipe\\pai-document-graph-97858b65-5bd7-46f0-947f-b23b1812ed1a';
const slot=Symbol.for('pai.document.graph.bridge.v1');
/** Local Windows pipe under the restricted process identity. No TCP listener,
 * bearer/secret export, arbitrary Graph request, URL, path or write operation. */
export async function ensureDocumentGraphBridge(verify){
 if(globalThis[slot]){globalThis[slot].verify=verify;return;}
 const state={verify,server:null,busy:false};
 const server=createServer(socket=>{
  let text='',dispatched=false;socket.setEncoding('utf8');socket.setTimeout(30000,()=>socket.destroy());
  socket.on('error',()=>{});socket.on('data',part=>{text+=part;if(text.length>512){socket.destroy();return;}if(dispatched||!text.includes('\n'))return;dispatched=true;
   void(async()=>{let owns=false;try{const request=JSON.parse(text.trim());if(request.action!=='verify-owned-document'||Object.keys(request).length!==1||state.busy)throw Error();state.busy=true;owns=true;const result=await state.verify();socket.end(JSON.stringify({status:'OK',document:result})+'\n');}catch{socket.end('{"status":"FAILED","category":"DOCUMENT_GRAPH_PROOF_NOT_CONFIRMED"}\n');}finally{if(owns)state.busy=false;}})();
  });
 });state.server=server;
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(pipe,resolve);});globalThis[slot]=state;
}
export async function closeDocumentGraphBridge(){const state=globalThis[slot];if(state){delete globalThis[slot];await new Promise(resolve=>state.server.close(resolve));}}
export async function verifyDocumentThroughBridge(){
 return new Promise((resolve,reject)=>{
  const socket=createConnection(pipe);let text='';socket.setEncoding('utf8');socket.setTimeout(30000,()=>socket.destroy(new Error('DOCUMENT_GRAPH_TIMEOUT')));
  socket.once('connect',()=>socket.write('{"action":"verify-owned-document"}\n'));socket.on('error',()=>reject(new Error('DOCUMENT_GRAPH_UNAVAILABLE')));
  socket.on('data',part=>{text+=part;if(text.length>12000){socket.destroy();reject(new Error('DOCUMENT_GRAPH_INVALID_RESPONSE'));return;}if(!text.includes('\n'))return;
   try{const response=JSON.parse(text.trim());if(response.status!=='OK'||!response.document)throw Error();socket.end();resolve(response.document);}catch{socket.destroy();reject(new Error('DOCUMENT_GRAPH_INVALID_RESPONSE'));}
  });socket.on('end',()=>{if(!text.includes('\n'))reject(new Error('DOCUMENT_GRAPH_CLOSED'));});
 });
}
