import {useEffect,useState} from 'react';
import type {ApiRequest,Report} from '../../api/contracts';
import type {LabDuty,ReviewView} from '../../api/planningContracts';
export default function ReviewPanel({report,read,onEdit}:{report:Report;read:ApiRequest;onEdit:()=>void}){
  const [duty,setDuty]=useState<LabDuty>('planeacion'),[review,setReview]=useState<ReviewView|null>(null),[target,setTarget]=useState(report.activityId),[note,setNote]=useState('Observación sintética de revisión');
  const [busy,setBusy]=useState(false),[message,setMessage]=useState('');
  const path=(action:string)=>'/planning/'+duty+'/'+action+'/'+encodeURIComponent(report.id);
  async function load(){const value=await read<ReviewView|null>(path('review'));setReview(value);}
  useEffect(()=>{setReview(null);setTarget(report.activityId);setMessage('');void load().catch(()=>setMessage('No se pudo consultar la revisión de laboratorio.'));},[report.id]);
  async function action(value:string){setBusy(true);setMessage('');try{
    const result=await read<{review:ReviewView}>(path(value==='seed'?'seed-review':'action'),{method:'POST',key:'review:'+crypto.randomUUID(),body:value==='seed'?{}:{action:value,target,note,expectedVersion:review?.version}});
    setReview(result.review);setMessage(value==='solicitar-reapertura'?'Solicitud justificada registrada. No se reabrió ni se modificó el historial.':'Operación sintética confirmada con versión e historial.');
  }catch{setMessage('Operación rechazada o no confirmada. Revisa perfil, estado, objetivo y versión; no se repitió.');}finally{setBusy(false);}}
  const can=(role:LabDuty[])=>role.includes(duty);
  const commands=[
    ['iniciar-revision','Iniciar revisión',can(['planeacion'])&&review?.state==='Enviado'],
    ['observar','Registrar observación',can(['planeacion','lider'])&&['En revisión','Devuelto con observación','Socializado'].includes(review?.state??'')],
    ['devolver','Devolver con observación',can(['planeacion','lider'])&&review?.state==='En revisión'],
    ['correccion','Presentar corrección',can(['gestor'])&&review?.state==='Devuelto con observación'],
    ['validar-item','Validar actividad o meta',can(['planeacion'])&&review?.state==='En revisión'],
    ['socializar','Registrar socialización',can(['planeacion'])&&review?.state==='Validado'],
    ['cerrar','Cerrar informe',can(['planeacion'])&&review?.state==='Socializado'],
    ['solicitar-reapertura','Solicitar reapertura de meta',can(['lider'])&&['Socializado','Cierre del informe'].includes(review?.state??'')],
    ['solicitar-ajuste','Solicitar ajuste justificado',can(['gestor','lider'])&&Boolean(review)],
  ] as const;
  return <section className="demo-card" aria-label="Bandeja de revisión de laboratorio"><span className="demo-kicker">PLANEACIÓN · CASO SINTÉTICO EN MEMORIA</span><h2>Revisión por actividad y meta</h2>
    <p>Este laboratorio prueba decisiones y trazabilidad; no acredita envío institucional ni archivos verificados. No concede roles reales. Sistemas no hereda facultades de validación.</p>
    <label>Perfil de laboratorio<select value={duty} onChange={e=>setDuty(e.target.value as LabDuty)}>{['planeacion','gestor','lider','sistemas'].map(v=><option key={v}>{v}</option>)}</select></label>
    {!review?<><p>Guarda primero la formulación de esta actividad y su periodo. El caso comienza en «Enviado» únicamente como fixture explícito de revisión, sin ejecutar un envío ni crear pruebas de archivo.</p><button className="demo-secondary" disabled={busy||duty!=='planeacion'} onClick={()=>void action('seed')}>Cargar caso sintético de revisión</button></>:<>
      <p><strong>Estado: {review.state}</strong> · origen: {review.origin==='synthetic-review'?'caso sintético, sin prueba de envío':'snapshot verificado'} · versión <code>{review.version}</code></p>
      <div className="demo-two"><label>Actividad o meta afectada<select value={target} onChange={e=>setTarget(e.target.value)}><option value={report.activityId}>Actividad {report.activityId}</option><option value={review.goalId}>Meta {review.goalId}</option></select></label><label>Observación o justificación<textarea required value={note} onChange={e=>setNote(e.target.value)}/></label></div>
      {review.state==='Devuelto con observación'&&<div className="demo-message"><p>Atender a más tardar el día siguiente. No hay vencimiento automático ni regla de días hábiles inferida. Guarda la corrección en el borrador antes de presentarla.</p><button onClick={onEdit}>Corregir en Registro de avances</button></div>}
      <p>Validaciones del caso: {review.validations.length} de 2 (actividad y meta). No es un porcentaje institucional de cumplimiento.</p>
      <div className="demo-actions">{commands.map(([id,label,enabled])=><button className="demo-secondary" key={id} disabled={busy||!enabled||!note.trim()} onClick={()=>void action(id)}>{label}</button>)}</div>
      <section><h3>Fotografías trimestrales conservadas</h3>{review.quarterHistory?.snapshots.length?<ul>{review.quarterHistory.snapshots.map(s=><li key={s.id}>{s.stage} · {s.capturedAt} · cantidad {s.report.quantity??'Sin cantidad'} · versión {s.report.version}<p>{s.report.narrative}</p><small>Huella {s.fingerprint}</small></li>)}</ul>:<p>Sin fotografía capturada; no se reconstruyen cortes históricos.</p>}<p>Ajustes y ventanas: propuestas pendientes de confirmación. Máximo una hora; vencimiento comprobado por reloj del servidor, sin conceder edición. T4 no admite excepción de Sistemas.</p><p>Conservación documental propuesta: diez años, pendiente de ratificación institucional y TRD. No se eliminan archivos automáticamente.</p></section><ol className="demo-audit">{review.history.map(e=><li key={e.id}><div><strong>{e.action} · {e.duty}</strong><p>{e.note}</p><small>{e.at} · objetivo {e.target}</small></div></li>)}</ol>
    </>}
    <button className="demo-text-button" disabled={busy} onClick={()=>void load().catch(()=>setMessage('No se confirmó la consulta.'))}>Actualizar revisión</button>
    {message&&<p role="status">{message}</p>}<p>Reabrir efectivamente, sobrescribir trimestres históricos y las excepciones T4 permanecen bloqueados hasta definir sus condiciones exactas.</p>
  </section>;
}
