// Pipe-only process double: no Graph, SQL, credentials or environment inspection.
import {createInterface} from 'node:readline';
const lines=createInterface({input:process.stdin,crlfDelay:Infinity});
for await(const line of lines){
 const frame=JSON.parse(line);
 console.log(JSON.stringify({final:true,status:frame.kind==='selfcheck'&&frame.text==='á 😀 漢字'?'OK':'FAILED',writes:0,networkRequests:0}));
 break;
}
lines.close();process.stdin.destroy();
