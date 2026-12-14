import {useState} from 'react';
import type {ApiRequest} from '../../api/contracts';
export default function EvidenceTarget({activityId,goal,onGoal,read}:{activityId:string;goal:string;onGoal:(id:string)=>void;read:ApiRequest}){
  const [goals,setGoals]=useState<string[]>([]),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  return <section><label>Destino de la referencia<select value={goal} onChange={e=>onGoal(e.target.value)}><option value="">Actividad actual</option>{goals.map(id=><option key={id} value={id}>Meta {id}</option>)}</select></label><button type="button" className="demo-text-button" disabled={busy} onClick={()=>{setBusy(true);setError('');void read<{activityId:string;goalId:string}[]>('/api/poc/actividades/'+encodeURIComponent(activityId)+'/metas').then(rows=>{if(!Array.isArray(rows)||rows.some(r=>r.activityId!==activityId))throw new Error();setGoals(rows.map(r=>r.goalId));}).catch(()=>setError('No se confirmaron las metas de esta actividad.')).finally(()=>setBusy(false));}}>Consultar metas autorizadas</button>{error&&<p role="alert">{error}</p>}<p>Seleccionar una meta no verifica un archivo ni permite enviarlo a Planeación.</p></section>;
}
