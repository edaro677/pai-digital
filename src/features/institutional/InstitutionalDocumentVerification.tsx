import {useState} from 'react';
import type {ApiRequest} from '../../api/contracts';
import {ApiError,resource} from '../../api/errors';
export function documentVerificationFailureMessage(failure:unknown):string{
 const status=failure instanceof ApiError&&Number.isInteger(failure.status)&&failure.status>=100&&failure.status<=599?' (HTTP '+failure.status+')':'';
 return 'No se confirmó una nueva verificación de SharePoint'+status+'. Los datos persistidos no se modificaron.';
}
export default function InstitutionalDocumentVerification({reportId,evidenceId,request,enabled}:{reportId:string;evidenceId:string;request:ApiRequest;enabled:boolean}){
 const [busy,setBusy]=useState(false),[message,setMessage]=useState('');
 async function verify(){setBusy(true);setMessage('');try{
  const result=await request<{status:string;sha256?:string;storageVersion?:string;verifiedAt?:string;submissionEnabled:false}>('/api/poc/reportes/'+resource(reportId)+'/documentos/'+resource(evidenceId)+'/verificacion');
  if(result.status!=='verified'||result.submissionEnabled!==false||!result.sha256||!/^[a-f0-9]{64}$/.test(result.sha256)||!result.storageVersion||!result.verifiedAt)throw Error();
  setMessage('Contenido verificado en SharePoint · versión '+result.storageVersion+' · SHA-256 '+result.sha256+'. No habilita envío.');
 }catch(failure){setMessage(documentVerificationFailureMessage(failure));}finally{setBusy(false);}}
 return <div><button className="demo-secondary" disabled={!enabled||busy} onClick={()=>void verify()}>Consultar verificación SharePoint</button>{message&&<p role="status">{message}</p>}</div>;
}
