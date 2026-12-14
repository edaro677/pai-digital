import {useEffect,useRef,useState} from 'react';
import type {ApiRequest} from '../../api/contracts';
import {ApiError,resource} from '../../api/errors';

export default function GoalLinksPanel({activityId,read}:{activityId:string;read:ApiRequest}){
  const [goals,setGoals]=useState<string[]|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const generation=useRef(0);
  useEffect(()=>{++generation.current;setGoals(null);setError('');setBusy(false);return()=>{++generation.current;};},[activityId,read]);
  async function load(){
    const current=++generation.current;setBusy(true);setError('');setGoals(null);
    try{
      const rows=await read<{activityId:string;goalId:string}[]>('/api/poc/actividades/'+resource(activityId)+'/metas');
      if(!Array.isArray(rows)||rows.some(row=>row.activityId!==activityId||typeof row.goalId!=='string'||!row.goalId)||new Set(rows.map(row=>row.goalId)).size!==rows.length)throw new Error();
      if(current===generation.current)setGoals(rows.map(row=>row.goalId));
    }catch(failure){if(current===generation.current)setError(failure instanceof ApiError&&failure.status===409?'La consulta de metas requiere la capacidad SQL 0002 habilitada.': 'No se pudieron confirmar las metas autorizadas. No se muestran datos alternativos.');}
    finally{if(current===generation.current)setBusy(false);}
  }
  return <section aria-label="Metas vinculadas a la actividad"><button className="demo-text-button" disabled={busy} onClick={()=>void load()}>{busy?'Consultando metas…':'Consultar metas vinculadas'}</button>
    {error&&<p role="alert">{error}</p>}{goals&&(goals.length?<ul>{goals.map(id=><li key={id}><code>{id}</code></li>)}</ul>:<p>No hay vínculos de metas en esta actividad.</p>)}
    <p className="demo-muted">Solo identificadores vinculados. Descripción, unidad, programación, indicadores y responsables requieren el catálogo aprobado; no se infieren de estos vínculos.</p></section>;
}
