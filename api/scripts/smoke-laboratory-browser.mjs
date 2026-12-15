// Explicit, isolated browser smoke. No institutional account, SQL or Graph credentials.
import {spawn} from 'node:child_process';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
if(process.argv.length!==3||process.argv[2]!=='--run')throw Error('EXPLICIT_LOCAL_RUN_REQUIRED');
const root=fileURLToPath(new URL('../.test-tmp/release-20261215/',import.meta.url));
const profile=root+'browser-'+crypto.randomUUID();await mkdir(profile,{recursive:true});
const browser=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless=new','--disable-gpu','--no-first-run','--disable-background-networking','--disable-extensions','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{stdio:'ignore',windowsHide:true});
let socket,sequence=0;const pending=new Map(),failures=[],screens=[];
const command=(method,params={})=>new Promise((resolve,reject)=>{const id=++sequence;const timer=setTimeout(()=>{pending.delete(id);reject(Error('CDP_TIMEOUT:'+method));},15000);pending.set(id,{resolve,reject,timer});socket.send(JSON.stringify({id,method,params}));});
async function evaluate(expression){const r=await command('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error('BROWSER_EVALUATION_FAILED');return r.result.value;}
async function waitFor(expression){for(let i=0;i<50;i++){if(await evaluate(expression))return;await delay(200);}throw Error('BROWSER_CONDITION_NOT_MET');}
async function click(label){const ok=await evaluate(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(label)});if(!b||b.disabled)return false;b.click();return true})()`);if(!ok)throw Error('BUTTON_UNAVAILABLE:'+label);await delay(100);}
async function field(selector,value){await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e||e.disabled)throw Error();Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e),'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}));})()`);await delay(100);}
try{
 let port;
 for(let i=0;i<60;i++){try{port=Number((await readFile(profile+'/DevToolsActivePort','utf8')).split('\n')[0]);break;}catch{await delay(200);}}
 if(!port)throw Error('ISOLATED_BROWSER_NOT_READY');
 const pages=await(await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 socket=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
 socket.onmessage=event=>{const r=JSON.parse(event.data);if(r.id){const p=pending.get(r.id);if(p){clearTimeout(p.timer);pending.delete(r.id);r.error?p.reject(Error(r.error.message)):p.resolve(r.result);}}else if(r.method==='Runtime.exceptionThrown')failures.push('PAGE_EXCEPTION');};
 await command('Runtime.enable');await command('Page.enable');await command('Network.enable');
 // Keep this browser on the loopback laboratory; Microsoft sign-in belongs to the user.
 await command('Network.setBlockedURLs',{urls:['https://*','http://login.microsoftonline.com/*']});
 for(const [name,width,height] of [['desktop',1440,900],['mobile',390,844]]){
  await command('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:name==='mobile'});
  await command('Page.navigate',{url:'http://localhost:5173/demo.html'});
  await waitFor("document.body.innerText.includes('Demostración sintética · sin cambios en SQL Server') && document.querySelector('.demo-stats') && !document.body.innerText.includes('Conecta el backend de demostración')");
  await waitFor("document.querySelectorAll('button').length>8");
  for(const label of ['Dashboard','Fichas','Actividades y metas','Registro de avances','Evidencias','Seguimiento']){
   if(name==='mobile'){await evaluate("document.querySelector('[aria-label=\"Abrir menú\"]').click()");await delay(250);}
   const clicked=await evaluate(`(()=>{const b=[...document.querySelectorAll('nav button')].find(b=>b.textContent.trim()===${JSON.stringify(label)});if(!b||b.disabled||b.getBoundingClientRect().right<0)return false;b.click();return true})()`);
   if(!clicked)throw Error('NAVIGATION_MISSING:'+label);
   await delay(300);
  }
  if(name==='desktop'){
   await click('Registro de avances');
   const activity=await evaluate("document.querySelector('#field-activity').options[1].value");
   await field('#field-activity',activity);await field('#field-period','2026-Q4');
   await field('#field-quantity','9007199254740993.000100');await field('#field-narrative','Recorrido navegador sintético: á 😀 漢字');
   await click('Guardar borrador');await waitFor("document.body.innerText.includes('Borrador guardado en el backend en memoria')");
   await click('Repetir última solicitud · comprobar idempotencia');await waitFor("document.body.innerText.includes('sin duplicar reporte ni auditoría')");
   await field('#field-quantity','9007199254740993.000200');await field('#field-narrative','Recorrido navegador sintético editado: á 😀 漢字');
   await click('Guardar cambios');await waitFor("document.body.innerText.includes('Borrador guardado en el backend en memoria')");
   await click('Asociar evidencia');await field('#field-name','Acta sintética de navegador.txt');
   await field('#field-storageReference','demo:browser-smoke:one');await field('#field-mediaType','text/plain');await field('#field-bytes','83');
   await click('Declarar referencia');await waitFor("document.body.innerText.includes('Referencia declarada y auditada')");
   await click('Seguimiento');await waitFor("document.body.innerText.includes('9007199254740993.000200')");
  }
  const layout=await evaluate("({overflow:document.documentElement.scrollWidth>innerWidth+2,reportModule:[...document.querySelectorAll('nav button')].some(b=>b.textContent.trim()==='Ficha de reporte'),synthetic:document.body.innerText.includes('Datos sintéticos · memoria temporal')})");
  if(layout.overflow||layout.reportModule||!layout.synthetic)throw Error('LAB_LAYOUT_REJECTED:'+name);
  const picture=await command('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await writeFile(root+name+'.png',Buffer.from(picture.data,'base64'));
  screens.push({viewport:name,width,height,navigationModules:6,horizontalOverflow:false});
 }
 if(failures.length)throw Error('BROWSER_PAGE_EXCEPTION');
 console.log(JSON.stringify({status:'OK',mode:'synthetic-memory',institutionalAuthentication:false,realSql:false,browserWorkflow:{create:true,edit:true,replay:true,evidenceDeclaration:true,institutionalFileVerification:false},screens}));
}finally{
 for(const p of pending.values())clearTimeout(p.timer);pending.clear();
 if(socket?.readyState===WebSocket.OPEN){try{await command('Browser.close');}catch{}socket.close();}
 if(browser.exitCode===null)browser.kill();
}
