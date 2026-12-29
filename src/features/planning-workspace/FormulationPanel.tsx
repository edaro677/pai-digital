import {useEffect,useRef,useState} from 'react';
import type {Activity,ApiRequest} from '../../api/contracts';
import type {CatalogDraft,CatalogView,LabDuty} from '../../api/planningContracts';
import {ApiError} from '../../api/errors';

export function formulationFailureMessage(failure:unknown):string{
  const ending=' No se repitió automáticamente.';
  if(!(failure instanceof ApiError))return 'No se confirmó la operación de formulación.'+ending;
  const messages:Record<number,string>={
    0:'No se recibió una respuesta confirmada de la API. Conserva los datos y no repitas el guardado.',
    400:'HTTP 400: la API rechazó los campos de formulación.',
    401:'HTTP 401: renueva la sesión institucional antes de continuar.',
    403:'HTTP 403: la operación no está habilitada para esta sesión.',
    404:'HTTP 404: la ficha u operación no está disponible para esta identidad.',
    409:'HTTP 409: existe un conflicto de versión o una condición de formulación incompatible.',
    413:'HTTP 413: la formulación supera el tamaño permitido.',
    415:'HTTP 415: el formato de la solicitud no es compatible.',
    500:'HTTP 500: la API no pudo confirmar la operación. Conserva los datos y no repitas el guardado.',
    503:'HTTP 503: la API no está disponible. Conserva los datos y no repitas el guardado.'
  };
  return (messages[failure.status]??'La API no confirmó la operación de formulación.')+ending;
}

/** Configuration validation only; does not change compliance formulas. */
export function autonomyCatalogIssue(input:CatalogDraft):string|null{
 if(!input.initiativeKind)return 'Selecciona el tipo de iniciativa: plan, programa o proyecto.';
 if(!input.goals.length||!input.activities.length)return 'Crea al menos una meta y una actividad antes de guardar.';
 for(const goal of input.goals){
  const rows=input.activities.filter(a=>a.goalId===goal.id);
  if(!rows.length)return 'Cada meta debe tener actividades vinculadas.';
  if(rows.some(a=>a.weight.length>64||!/^\d+(?:\.\d+)?$/.test(a.weight)))return 'Completa los pesos con decimales no negativos y punto decimal.';
  const scale=Math.max(...rows.map(a=>(a.weight.split('.')[1]??'').length));
  const total=rows.reduce((sum,a)=>{const [whole,fraction='']=a.weight.split('.');return sum+BigInt(whole)*10n**BigInt(scale)+BigInt(fraction.padEnd(scale,'0')||'0');},0n);
  if(total!==100n*10n**BigInt(scale))return 'Los pesos deben sumar exactamente 100 % por meta.';
 }
 return null;
}

export function syntheticCatalog(activities:Activity[],year=2027):CatalogDraft{
  const goal='demo-goal-'+year;
  return {year,line:'Línea sintética de demostración',initiative:'Iniciativa sintética',commitment:'Compromiso sintético',responsibleIds:['synthetic-user-alpha'],
    goals:[{id:goal,code:'META-SINTETICA-01',title:'Meta de acompañamiento · ejemplo',indicator:'Indicador de resultado pendiente de fórmula aprobada',unit:'cantidad'}],
    activities:activities.map((a,i)=>({activityId:a.id,goalId:goal,weight:i===0?'50':'50',quarters:['1',null,null,null],expectedProduct:'Acta de actividad · ejemplo sintético'})),
    closes:[`${year}-03-31T23:59:00.000Z`,`${year}-06-30T23:59:00.000Z`,`${year}-09-30T23:59:00.000Z`,`${year}-12-31T23:59:00.000Z`]};
}
export default function FormulationPanel({fichaId,activities,read,onPeriod,onActivitySaved,institutional=false,canWrite=false,period='2027-Q1',autonomous=false,responsibleId,namespace}:{fichaId:string;activities:Activity[];read:ApiRequest;onPeriod:(period:string)=>void;onActivitySaved:()=>Promise<void>;institutional?:boolean;canWrite?:boolean;period?:string;autonomous?:boolean;responsibleId?:string;namespace?:string}){
  const initial=():CatalogDraft=>institutional?{year:Number(period.slice(0,4)),line:'',initiative:'',commitment:'',responsibleIds:autonomous&&responsibleId?[responsibleId]:[],goals:autonomous?[{id:'goal-'+crypto.randomUUID(),code:'',title:'',indicator:'',unit:'cantidad'}]:[],activities:[],closes:[null,null,null,null]}:syntheticCatalog(activities);
  const [duty,setDuty]=useState<LabDuty>('planeacion'),[draft,setDraft]=useState(initial),[saved,setSaved]=useState<CatalogView|null>(null);
  const [reason,setReason]=useState(institutional?'':'Configuración sintética inicial'),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[preview,setPreview]=useState<unknown>(null);
  const [importText,setImportText]=useState('[{"code":"META-EJEMPLO","title":"Meta de ejemplo","applies":true,"exceptionReason":""}]');
  const [activityId,setActivityId]=useState(autonomous?namespace+'-'+crypto.randomUUID():'demo-activity-2027-extra'),[activityDescription,setActivityDescription]=useState(autonomous?'':'Actividad sintética adicional');
  const baseline=useRef(JSON.stringify(draft));const dirty=JSON.stringify(draft)!==baseline.current;
  useEffect(()=>{const value=initial();setDraft(value);setSaved(null);setMessage('');baseline.current=JSON.stringify(value);},[fichaId]);
  useEffect(()=>{const prevent=(e:BeforeUnloadEvent)=>{if(dirty){e.preventDefault();e.returnValue='';}};window.addEventListener('beforeunload',prevent);return()=>window.removeEventListener('beforeunload',prevent);},[dirty]);
  useEffect(()=>{const prevent=(e:Event)=>{if(dirty&&!window.confirm('Hay cambios de formulación sin guardar. ¿Descartarlos?'))e.preventDefault();};window.addEventListener('pai:before-context-change',prevent);return()=>window.removeEventListener('pai:before-context-change',prevent);},[dirty]);
  const endpoint=(kind:string)=>institutional?'/api/poc/planning/'+kind+'/'+encodeURIComponent(fichaId):'/planning/'+duty+'/'+kind+'/'+encodeURIComponent(fichaId);
  async function run(work:()=>Promise<void>){setBusy(true);setMessage('');try{await work();}catch(failure){setMessage(formulationFailureMessage(failure));}finally{setBusy(false);}}
  function load(){if(dirty&&saved&&!window.confirm('¿Descartar los cambios de formulación sin guardar?'))return;void run(async()=>{const value=await read<CatalogView|null>(endpoint('catalog')+'?year='+draft.year);setSaved(value);if(value){const {fichaId:_,version:__,history:___,...input}=value;setDraft(input);baseline.current=JSON.stringify(input);}setMessage(value?'Formulación consultada.':'No hay formulación guardada para esta vigencia.');});}
  const updateGoal=(key:keyof CatalogDraft['goals'][number],value:string,index=0)=>setDraft(s=>({...s,goals:s.goals.map((g,i)=>i===index?{...g,[key]:value}:g)}));
  const updateActivity=(i:number,key:string,value:unknown)=>setDraft(s=>({...s,activities:s.activities.map((a,j)=>i===j?{...a,[key]:value}:a)}));
  return <section className="demo-card" aria-label={institutional?"Formulación y programación institucional":"Formulación y programación de laboratorio"}>
    <span className="demo-kicker">{autonomous?'FORMULACION INSTITUCIONAL':institutional?'PILOTO INSTITUCIONAL · SQL':'LABORATORIO · MEMORIA · SIN ESCRITURAS SQL'}</span><h2>Formulación y programación trimestral</h2>
    {!institutional&&<p>Datos sintéticos. Fecha simulada: 15 de marzo de 2027. No es el catálogo PAI 2027 aprobado. Configura una meta y sus actividades actuales; no se crean dependencias institucionales.</p>}
    {!institutional&&<label>Perfil de laboratorio<select value={duty} onChange={e=>setDuty(e.target.value as LabDuty)}>{['planeacion','gestor','lider','sistemas'].map(v=><option key={v}>{v}</option>)}</select></label>}
    {institutional&&<button className="demo-secondary" disabled={busy} onClick={load}>Consultar formulación SQL</button>}
    <form onSubmit={e=>{e.preventDefault();void run(async()=>{
      if(autonomous){const issue=autonomyCatalogIssue(draft);if(issue){setMessage(issue);return;}}
      const result=await read<{catalog:CatalogView}>(endpoint('catalog'),{method:'POST',key:'formulation:'+crypto.randomUUID(),body:{input:draft,expectedVersion:saved?.version??null,justification:reason}});
      setSaved(result.catalog);baseline.current=JSON.stringify(draft);setMessage(institutional?'Formulación confirmada por la API institucional con versión, historial e idempotencia.':'Formulación guardada en memoria con versión, historial e idempotencia.');
    });}}><fieldset disabled={busy||institutional&&(!canWrite||!saved&&!autonomous)}><div className="demo-two">
      <label>Vigencia<input readOnly={institutional} type="number" min={2027} max={2036} value={draft.year} onChange={e=>{setDraft(syntheticCatalog(activities,Number(e.target.value)));setSaved(null);}}/></label>
      <label>Línea estratégica<input required value={draft.line} onChange={e=>setDraft({...draft,line:e.target.value})}/></label>
      <label>Iniciativa<input required value={draft.initiative} onChange={e=>setDraft({...draft,initiative:e.target.value})}/></label>
      {autonomous&&<label>Tipo de iniciativa<select required value={draft.initiativeKind??''} onChange={e=>setDraft({...draft,initiativeKind:(e.target.value||undefined) as CatalogDraft['initiativeKind']})}><option value="">Selecciona tipo</option><option value="plan">Plan</option><option value="programa">Programa</option><option value="proyecto">Proyecto</option></select></label>}
      <label>Compromiso<input required value={draft.commitment} onChange={e=>setDraft({...draft,commitment:e.target.value})}/></label>
      <label>{institutional?'Responsables propuestos · usuarios PAI':'Responsables propuestos · IDs sintéticos'}<input required disabled={saved!==null} value={draft.responsibleIds.join(',')} onChange={e=>setDraft({...draft,responsibleIds:e.target.value.split(',').map(v=>v.trim()).filter(Boolean)})}/><small>No concede acceso. Reasignaciones posteriores requieren definición institucional.</small></label>
      <label>Código de meta<input required value={draft.goals[0]?.code??''} onChange={e=>updateGoal('code',e.target.value)}/></label>
      <label>Descripción de la meta<input required value={draft.goals[0]?.title??''} onChange={e=>updateGoal('title',e.target.value)}/></label>
      <label>Indicador de resultado<input required value={draft.goals[0]?.indicator??''} onChange={e=>updateGoal('indicator',e.target.value)}/></label>
      <label>Unidad de medida<select value={draft.goals[0]?.unit} onChange={e=>updateGoal('unit',e.target.value)}><option value="cantidad">Cantidad</option><option value="porcentaje">Porcentaje</option><option value="moneda">Valor monetario</option></select></label>
    </div>{draft.goals.slice(1).map((g,n)=><div className="demo-two" key={g.id}><label>Código de meta {n+2}<input required value={g.code} onChange={e=>updateGoal('code',e.target.value,n+1)}/></label><label>Descripción de meta {n+2}<input required value={g.title} onChange={e=>updateGoal('title',e.target.value,n+1)}/></label><label>Indicador de meta {n+2}<input required value={g.indicator} onChange={e=>updateGoal('indicator',e.target.value,n+1)}/></label><label>Unidad<select value={g.unit} onChange={e=>updateGoal('unit',e.target.value,n+1)}><option value="cantidad">Cantidad</option><option value="porcentaje">Porcentaje</option><option value="moneda">Valor monetario</option></select></label></div>)}{(!institutional||autonomous)&&<button type="button" className="demo-secondary" disabled={duty!=='planeacion'||saved!==null&&(autonomous?saved.year<=new Date().getUTCFullYear():saved.year<=2027)} onClick={()=>setDraft({...draft,goals:[...draft.goals,{id:(autonomous?'goal-':'demo-goal-')+crypto.randomUUID(),code:'',title:'',indicator:'',unit:'cantidad'}]})}>{autonomous?'Agregar meta e indicador':'Añadir meta sintética'}</button>}<p>No se suman indicadores de resultado a partir del cumplimiento de las actividades. Cantidades y pesos se conservan como decimales exactos. Las metas existentes de una vigencia iniciada no se modifican.</p>
    {draft.activities.map((a,i)=><article className="demo-soft demo-card" key={a.activityId}><h3>{activities.find(x=>x.id===a.activityId)?.description??a.activityId}</h3><label>Meta relacionada<select value={a.goalId} onChange={e=>updateActivity(i,'goalId',e.target.value)}>{draft.goals.map(g=><option key={g.id} value={g.id}>{g.code||g.id}</option>)}</select></label><div className="demo-two"><label>Peso porcentual<input required inputMode="decimal" value={a.weight} onChange={e=>updateActivity(i,'weight',e.target.value)}/></label><label>Producto esperado<input required value={a.expectedProduct} onChange={e=>updateActivity(i,'expectedProduct',e.target.value)}/></label></div><div className="demo-two"><label>Fuente · referencia de formulación<input maxLength={256} value={a.source??''} placeholder="Sin registrar" onChange={e=>updateActivity(i,'source',e.target.value||undefined)}/></label><label>Presupuesto · decimal exacto<input inputMode="decimal" value={a.budget??''} placeholder="No informado; no equivale a cero" onChange={e=>updateActivity(i,'budget',e.target.value||null)}/></label></div><div className="demo-two">{a.quarters.map((q,j)=><label key={j}>Cantidad programada T{j+1}<input inputMode="decimal" value={q??''} placeholder="Sin programación" onChange={e=>updateActivity(i,'quarters',a.quarters.map((v,k)=>k===j?e.target.value||null:v))}/></label>)}</div></article>)}
    <h3>Fechas de cierre del cargue · UTC</h3><div className="demo-two">{draft.closes.map((q,i)=><label key={i}>Cierre T{i+1}<input value={q??''} onChange={e=>setDraft({...draft,closes:draft.closes.map((v,j)=>j===i?e.target.value||null:v)})}/></label>)}</div>
    <label>Justificación del cambio<textarea required value={reason} onChange={e=>setReason(e.target.value)}/></label>
    <button className="demo-primary" disabled={duty!=='planeacion'}>{institutional?'Guardar formulación':'Guardar formulación sintética'}</button><button type="button" className="demo-secondary" onClick={load}>Consultar versión guardada</button>
    </fieldset></form>
    {saved&&<><p>Versión: <code>{saved.version}</code>. Los pesos deben sumar exactamente 100 % por meta antes del reporte; no se redondean.</p><button className="demo-secondary" disabled={busy||dirty} onClick={()=>onPeriod(saved.year+'-Q1')}>Registrar avance en {saved.year}-Q1</button><ul>{saved.history.map(e=><li key={e.id}>{e.action} · {e.duty} · {e.note}</li>)}</ul></>}
    {(!institutional||autonomous&&canWrite)&&<details><summary>{autonomous?'Crear actividad':'Crear o editar actividad sintética'}</summary><p>Completa una justificacion antes de crear la actividad. Luego registra peso, producto, fuente, presupuesto y programacion, y guarda la formulacion.</p><label>Identificador<input readOnly={autonomous} value={activityId} onChange={e=>setActivityId(e.target.value)}/></label><label>Descripción<input value={activityDescription} onChange={e=>setActivityDescription(e.target.value)}/></label>{!autonomous&&<select aria-label="Actividad a editar" value={activities.some(a=>a.id===activityId)?activityId:''} onChange={e=>{const a=activities.find(a=>a.id===e.target.value);if(a){setActivityId(a.id);setActivityDescription(a.description);}}}><option value="">Nueva actividad</option>{activities.map(a=><option key={a.id} value={a.id}>{a.description}</option>)}</select>}<button disabled={busy||duty!=='planeacion'||autonomous&&(!reason.trim()||!activityDescription.trim())} onClick={()=>void run(async()=>{
      const existing=activities.find(a=>a.id===activityId);const result=await read<{activity:Activity}>(endpoint('activity'),{method:'POST',key:'activity:'+crypto.randomUUID(),body:{id:activityId,description:activityDescription,expectedVersion:existing?.version??null,justification:reason}});
      setDraft(s=>({...s,activities:s.activities.some(a=>a.activityId===result.activity.id)?s.activities:[...s.activities,{activityId:result.activity.id,goalId:s.goals[0].id,weight:autonomous?'':'0',quarters:[null,null,null,null],expectedProduct:autonomous?'':'Producto por definir'}]}));if(autonomous){setActivityId(namespace+'-'+crypto.randomUUID());setActivityDescription('');}
      try{await onActivitySaved();setMessage(autonomous?'Actividad creada en SQL. Completa sus campos y guarda la formulacion.':'Actividad guardada en memoria; completa su programación y guarda la formulación.');}
      catch{setMessage('La actividad fue creada, pero no se pudo actualizar la lista. Conserva los campos de formulación y consulta la ficha después de guardarla. No vuelvas a crear esta actividad.');}
    })}>{autonomous?'Crear actividad':'Guardar actividad sintética'}</button></details>}
    {!institutional&&<details><summary>Vista previa de carga de metas · sin importar</summary><p>Contrato preliminar JSON; no es la plantilla institucional definitiva. Detecta duplicados y excepciones sin justificación.</p><textarea aria-label="Registros de importación preliminar" value={importText} onChange={e=>setImportText(e.target.value)}/><button disabled={busy} onClick={()=>void run(async()=>{setPreview(await read(endpoint('import-preview'),{method:'POST',key:'preview:'+crypto.randomUUID(),body:{year:draft.year,rows:JSON.parse(importText)}}));})}>Validar vista previa</button>{preview!==null&&<pre>{JSON.stringify(preview,null,2)}</pre>}</details>}
    {message&&<p role="status" className="demo-message">{message}</p>}
  </section>;
}
