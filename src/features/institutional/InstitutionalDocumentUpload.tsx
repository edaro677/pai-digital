import {diagnosticsEnabled} from '../planning-workspace/presentation';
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
  setConfirmed(true);await onSaved();setMessage(replay?'El guardado anterior está confirmado. No se cargó otro archivo.':'Archivo adjuntado y comprobado. Ya puedes consultarlo entre las evidencias del avance.');
 }catch(error){const uncertain=!(error instanceof ApiError)||error.status===0||error.status>=500||error.status===409;
  if(uncertain)setBlocked(true);setMessage(uncertain?'No se confirmó la carga. No adjuntes el archivo de nuevo; utiliza la recuperación para comprobar el intento anterior.':'No se pudo adjuntar. Revisa el formato, el tamaño del archivo y tu autorización.');
 }finally{setBusy(false);}}
 return <section className="demo-card" aria-label="Documento institucional SharePoint"><h2>Adjuntar evidencia</h2><p>Selecciona un PDF, una imagen PNG o JPG, o un archivo TXT de hasta 4 MiB. Cada reporte admite un intento de carga.</p>
 <input aria-label="Archivo de evidencia" type="file" accept=".pdf,.png,.jpg,.jpeg,.txt" disabled={!enabled||busy||confirmed||attempt.current?.recoveryAttempted} onChange={e=>setFile(e.target.files?.[0]??null)}/>
 <button className="demo-primary" disabled={!enabled||busy||blocked||confirmed||!file} onClick={()=>void send()}>Adjuntar archivo</button>
 {!confirmed&&<details className="upload-recovery" open={blocked||undefined}><summary>¿Se interrumpió una carga anterior?</summary><p>Selecciona el mismo archivo para comprobar el intento anterior sin volver a cargarlo.</p><button className="demo-secondary" disabled={!enabled||busy||attempt.current?.recoveryAttempted||!attempt.current&&!file} onClick={()=>void recover()}>Comprobar carga anterior</button></details>}
 {diagnosticsEnabled()&&confirmed&&<button className="demo-secondary" disabled={!enabled||busy||blocked} onClick={()=>void send(true)}>Comprobar idempotencia documental</button>}
 {!enabled&&<p>La cuenta o la ventana vigente no permiten cargar documentos.</p>}{message&&<p role="status">{message}</p>}</section>;
}
