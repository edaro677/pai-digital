import {useEffect,useRef,useState} from 'react';
import type {ApiRequest} from '../../api/contracts';
import type {AutonomyBootstrap} from '../../api/formulationAutonomy';
import {ApiError} from '../../api/errors';
export default function AutonomyFichaPanel({request,onCreated}:{request:ApiRequest;onCreated:()=>Promise<void>}){
 const [data,setData]=useState<AutonomyBootstrap|null>(null),[label,setLabel]=useState(''),[dependency,setDependency]=useState(''),[year,setYear]=useState(''),[reason,setReason]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[blocked,setBlocked]=useState(false);
 const attempt=useRef<{key:string;body:unknown}|null>(null);
 useEffect(()=>{void request<AutonomyBootstrap>('/api/poc/autonomy/bootstrap').then(setData).catch(()=>setMessage('No se pudo consultar la habilitación para crear fichas.'));},[request]);
 if(!data?.canCreate)return message?<p role="status">{message}</p>:null;
 return <section className="demo-card" aria-label="Creación institucional de ficha"><h2>Crear ficha PAI</h2><p>Solo en la dependencia, vigencia y ventana aprobadas. No concede facultades administrativas de Microsoft ni SQL.</p>
 <form onSubmit={e=>{e.preventDefault();if(busy||blocked)return;setBusy(true);setMessage('');
 const body={id:data.namespace+'-'+crypto.randomUUID(),dependencyId:dependency,cycleLabel:label,year:Number(year),justification:reason};attempt.current={key:'ficha:'+crypto.randomUUID(),body};
 void request('/api/poc/autonomy/fichas',{method:'POST',...attempt.current}).then(async()=>{await onCreated();setMessage('Ficha creada y acceso de Planeación confirmado. Selecciónala para diligenciar su formulación.');setLabel('');setReason('');attempt.current=null;}).catch(error=>{if(!(error instanceof ApiError)||error.status===0||error.status>=500||error.status===409)setBlocked(true);setMessage('No se confirmó la creación. Consulta la lista antes de continuar; no repitas una solicitud incierta.');}).finally(()=>setBusy(false));
 }}><fieldset disabled={busy||blocked}><div className="demo-two"><label>Dependencia autorizada<select required value={dependency} onChange={e=>setDependency(e.target.value)}><option value="">Selecciona dependencia</option>{data.dependencyIds.map(id=><option key={id}>{id}</option>)}</select></label><label>Vigencia<select required value={year} onChange={e=>setYear(e.target.value)}><option value="">Selecciona vigencia</option>{data.years.map(y=><option key={y}>{y}</option>)}</select></label></div><label>Nombre o ciclo de la ficha<input required maxLength={256} value={label} onChange={e=>setLabel(e.target.value)}/></label><label>Justificación de creación<textarea required maxLength={2000} value={reason} onChange={e=>setReason(e.target.value)}/></label><button className="demo-primary">Crear ficha</button></fieldset></form>{message&&<p role="status">{message}</p>}</section>;
}
