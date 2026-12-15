import {useRef,useState} from 'react';
import {createDocumentTrialClient,documentTrialText,documentTrialFailure} from './documentTrialClient';
import type {DocumentTrialState} from './documentTrialClient';
type Client=Awaited<ReturnType<typeof createDocumentTrialClient>>;
export default function DocumentTrialPanel({token}:{token:()=>Promise<string>}){
 const client=useRef<Client|null>(null),last=useRef<{operation:'create'|'associate';version?:string}|null>(null);
 const [state,setState]=useState<DocumentTrialState|null>(null),[busy,setBusy]=useState(false),[selected,setSelected]=useState(false),[message,setMessage]=useState(''),[ambiguous,setAmbiguous]=useState(false);
 const run=async(action:()=>Promise<void>,write=false)=>{if(busy)return;setBusy(true);setMessage('');try{await action();}catch(error){const failure=documentTrialFailure(error,write);if(failure.ambiguous)setAmbiguous(true);setMessage(failure.message);}finally{setBusy(false);}};
 const read=async()=>{if(!client.current)client.current=await createDocumentTrialClient(token,import.meta.env.DEV,location.origin);setState(await client.current.read());};
 return <section className="surface" aria-label="Ensayo documental SQL autorizado">
  <h2>Ensayo documental · SharePoint y SQL</h2>
  <p>Datos exclusivamente sintéticos. El archivo fue cargado por el operador restringido; esta pantalla asocia y consulta su referencia. No habilita cargas institucionales generales ni envío.</p>
  <button className="auth-button" disabled={busy} onClick={()=>void run(read)}>Consultar ensayo autorizado</button>
  {state&&<>
   {state.recoveryReadOnly&&<p role="status">Recuperación de solo lectura. La ventana de edición anterior permanece caducada; no se permiten nuevas escrituras ni replay.</p>}
   <dl><dt>Ficha</dt><dd>{state.fichaId}</dd><dt>Actividad</dt><dd>{state.activityId}</dd><dt>Periodo sintético</dt><dd>{state.period}</dd><dt>Archivo en SharePoint</dt><dd>{state.document.name} · {state.document.sizeBytes} bytes · versión {state.document.version}</dd><dt>Estado SQL</dt><dd>{state.associated?'Referencia y recibo de verificación persistidos':state.reportVersion?'Borrador creado; asociación pendiente':'Borrador pendiente'}</dd></dl>
   <p>Destino: actividad del ensayo. La meta y su relación pueden consultarse; este recorrido no simula una autorización general ni un envío.</p>
   <label>Adjuntar el archivo sintético para comprobar coincidencia<input type="file" accept="text/plain,.txt" disabled={busy||ambiguous} onChange={event=>{const file=event.target.files?.[0];setSelected(false);if(!file)return;if(file.size!==83){setMessage('Solo se admite el archivo sintético conocido de 83 bytes.');return;}void file.text().then(text=>{setSelected(text===documentTrialText);setMessage(text===documentTrialText?'Contenido sintético coincidente; no se creó otro archivo remoto.':'El contenido no corresponde al ensayo y no se enviará.');}).catch(()=>setMessage('No se pudo leer el archivo local.'));}}/></label>
   <button className="auth-button" disabled={busy||ambiguous} onClick={()=>{const file=new File([documentTrialText],state.document.name,{type:'text/plain'});setSelected(file.size===83);setMessage('Archivo sintético generado en memoria y coincidente con el ya verificado en SharePoint.');}}>Usar archivo sintético conocido</button>
   <div className="demo-actions">
    <button className="auth-button" disabled={busy||ambiguous||state.recoveryReadOnly||state.reportVersion!==null} onClick={()=>void run(async()=>{last.current={operation:'create'};await client.current!.create();await read();setMessage('Borrador confirmado por la API del ensayo.');},true)}>Crear borrador sintético</button>
    <button className="auth-button" disabled={busy||ambiguous||state.recoveryReadOnly||!selected||!state.reportVersion||state.associated} onClick={()=>void run(async()=>{const version=state.reportVersion!;last.current={operation:'associate',version};await client.current!.associate(version);await read();setMessage('Asociación confirmada por la API. La persistencia se verifica además desde la conexión SQL independiente.');},true)}>Asociar documento ya verificado</button>
    <button className="auth-button" disabled={busy||ambiguous||state.recoveryReadOnly||!last.current} onClick={()=>void run(async()=>{if(last.current?.operation==='create')await client.current!.create();else await client.current!.associate(last.current!.version!);await read();setMessage('Replay explícito con la misma clave y contenido confirmado. El observador comprobará ausencia de duplicados.');},true)}>Comprobar idempotencia</button>
   </div>
   <p>SHA-256 del contenido verificado: <code>{state.document.sha256}</code>. Verificado no equivale a válido para envío institucional.</p>
  </>}
  {message&&<p role="status">{message}</p>}
 </section>;
}
