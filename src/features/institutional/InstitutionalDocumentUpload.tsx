import {useEffect,useRef,useState} from 'react';
import type {ApiRequest,Report} from '../../api/contracts';
import {ApiError,resource} from '../../api/errors';
type Attempt={path:string;key:string;body:unknown;recoveryAttempted?:boolean};
export default function InstitutionalDocumentUpload({report,request,enabled,onSaved}:{report:Report;request:ApiRequest;enabled:boolean;onSaved:()=>Promise<void>}){
 const [file,setFile]=useState<File|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[blocked,setBlocked]=useState(false),[confirmed,setConfirmed]=useState(false);
 const attempt=useRef<Attempt|null>(null);
 useEffect(()=>{setFile(null);setMessage('');setBlocked(false);setConfirmed(false);attempt.current=null;},[report.id]);
 async function prepareAttempt(){
  if(!file||file.size<1||file.size>4*1024*1024||!['application/pdf','image/png','image/jpeg','text/plain'].includes(file.type))throw new ApiError(400,'FILE_NOT_ACCEPTED');
  const bytes=new Uint8Array(await file.arrayBuffer());let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return {path:'/api/poc/reportes/'+resource(report.id)+'/documentos',key:'pai:document:'+crypto.randomUUID(),body:{expectedVersion:report.version,period:report.period,target:{kind:'activity',activityId:report.activityId},name:file.name,mediaType:file.type,base64:btoa(binary)}};
 }
 async function recover(){
  if(busy||!enabled||confirmed||attempt.current?.recoveryAttempted)return;
  setBusy(true);setMessage('');try{
   const original=attempt.current??await prepareAttempt();
   attempt.current={...original,path:'/api/poc/reportes/'+resource(report.id)+'/documentos/recuperar',recoveryAttempted:true};
   await request(attempt.current.path,{method:'POST',key:attempt.current.key,body:attempt.current.body});
   setConfirmed(true);setBlocked(false);await onSaved();setMessage('Archivo existente verificado y asociado. No se ejecutó otra carga.');
  }catch{setBlocked(true);setMessage('Recuperación no confirmada. No se ejecutó otra carga; conserva el intento para revisión.');}finally{setBusy(false);}
 }
 async function send(replay=false){if(busy||blocked||!enabled)return;setBusy(true);setMessage('');try{
  if(!replay){
   attempt.current=await prepareAttempt();
  }
  if(!attempt.current)throw Error();await request(attempt.current.path,{method:'POST',key:attempt.current.key,body:attempt.current.body});
  setConfirmed(true);await onSaved();setMessage(replay?'Replay confirmado por la API sin otra carga.':'Archivo y referencia confirmados por la API. La integridad documental no habilita envío.');
 }catch(error){const uncertain=!(error instanceof ApiError)||error.status===0||error.status>=500||error.status===409;
  if(uncertain)setBlocked(true);setMessage(uncertain?'Resultado no confirmado. No vuelvas a cargar: el servidor conserva el intento para revisión selectiva.':'No se admitió la operación. Revisa el archivo y las capacidades vigentes.');
 }finally{setBusy(false);}}
 return <section className="demo-card" aria-label="Documento institucional SharePoint"><h2>Carga y asociación documental</h2><p>Archivo nuevo en la biblioteca autorizada; máximo 4 MiB y un intento por reporte durante el piloto. No se modifican documentos existentes.</p>
 <input aria-label="Archivo de evidencia" type="file" accept=".pdf,.png,.jpg,.jpeg,.txt" disabled={!enabled||busy||confirmed||attempt.current?.recoveryAttempted} onChange={e=>setFile(e.target.files?.[0]??null)}/>
 <button className="demo-primary" disabled={!enabled||busy||blocked||confirmed||!file} onClick={()=>void send()}>Cargar, verificar y asociar</button>
 {!confirmed&&<button className="demo-secondary" disabled={!enabled||busy||attempt.current?.recoveryAttempted||!attempt.current&&!file} onClick={()=>void recover()}>Recuperar archivo ya cargado · sin nueva carga</button>}
 {confirmed&&<button className="demo-secondary" disabled={!enabled||busy||blocked} onClick={()=>void send(true)}>Comprobar idempotencia documental</button>}
 {!enabled&&<p>La cuenta o la ventana vigente no permiten cargar documentos.</p>}{message&&<p role="status">{message}</p>}</section>;
}
