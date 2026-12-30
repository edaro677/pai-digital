import {diagnosticsEnabled,periodLabel} from './presentation';
import {useEffect,useState} from 'react';
import type {ApiRequest} from '../../api/contracts';
import './compliance.css';
interface Value {display:string;numerator:string;denominator:string;approximate:boolean}
interface Signal {signal:string;reason:string|null}
interface Row {activityId:string;description:string;unit:string;programmed:string|null;attained:string|null;weight:string;quarter:{general:Value|null;excel:Value|null;ratio:Value|null;issues:string[]};quarterSignal:Signal;annual:{value:Value;issues:string[]};evidenceStates:{declared:number;verified:null}[]}
interface Result {period:string;version:string;uniqueGoalCount:number;lines:{id:string;title:string;visualIdentity:string|null;goalCount:number;percentage:null}[];goals:{id:string;code:string;title:string;lineId:string;mode:string;measurementSource:{fichaId:string;goalId:string}|null;activityContribution:Value|null;annualWeightedCompliance?:{value:Value|null;issues:string[]}|null;indicatorResult:null;signal:Signal;sources:{fichaId:string;goalId:string;activities:Row[];configurationIssues?:string[]}[]}[];institutionalPercentage:null}
const value=(v:Value|null)=>v?v.display+' %':'No calculable';
const labels:Record<string,string>={rojo:'Rojo',amarillo:'Amarillo','verde-claro':'Verde claro','verde-oscuro':'Verde oscuro',pendiente:'Pendiente'};
function Light({signal}:{signal:Signal}){
 const colored=['rojo','amarillo','verde-claro','verde-oscuro'].includes(signal.signal);
 const label=labels[signal.signal]??'Pendiente';
 return <span className={'compliance-signal '+signal.signal+(colored?' compliance-signal-dot':'')} role={colored?'img':undefined} aria-label={colored?'Semáforo de cumplimiento: '+label:undefined}>{colored?null:label}</span>;
}
export default function CompliancePanel({fichaId,read,institutional=false,period:contextPeriod='2027-Q1'}:{fichaId:string;read:ApiRequest;institutional?:boolean;period?:string}){
 const [period,setPeriod]=useState(contextPeriod),[data,setData]=useState<Result|null>(null),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[line,setLine]=useState('all');
 useEffect(()=>{setData(null);setMessage('');setLine('all');setPeriod(contextPeriod);},[fichaId,contextPeriod]);
 return <section className="demo-card compliance-panel" aria-label="Cumplimiento y metas compartidas">
  <header className="compliance-heading"><h2>Cumplimiento trimestral y anual</h2><p>{institutional?'Resultados de la ficha seleccionada.':'Solo laboratorio.'} Consulta el aporte del trimestre y el resultado anual de las actividades.</p></header>
  <form className="compliance-query" onSubmit={e=>{e.preventDefault();setBusy(true);setMessage('');setData(null);void read<Result|null>((institutional?'/api/poc/planning/compliance/':'/portfolio-lab/compliance/')+fichaId+'?period='+encodeURIComponent(period)).then(v=>{setData(v);if(!v)setMessage('Configura primero la jerarquía y las metas compartidas en Actividades y metas.');}).catch(()=>setMessage('No se confirmó el cálculo. Comprueba periodo, fuentes y autorización de todas las fichas vinculadas.')).finally(()=>setBusy(false));}}>
   <label>Periodo del cálculo<input required value={period} onChange={e=>setPeriod(e.target.value)} placeholder="2027-Q1"/></label>
   <label>Línea estratégica<select value={line} onChange={e=>setLine(e.target.value)}><option value="all">Todas las líneas autorizadas</option>{data?.lines.map(l=><option key={l.id} value={l.id}>{l.title}</option>)}</select></label>
   <button className="demo-secondary" disabled={busy}>{busy?'Consultando…':'Consultar cumplimiento'}</button>
  </form>
  {message&&<p role="status">{message}</p>}
  {data&&<>
   <div className="compliance-context"><span className="compliance-period">{periodLabel(data.period)}</span><span><strong>{data.uniqueGoalCount}</strong> {data.uniqueGoalCount===1?'meta institucional única':'metas institucionales únicas'}</span><span>Las metas compartidas se cuentan una sola vez.</span></div>
   <div className="compliance-lines">{data.lines.filter(l=>line==='all'||l.id===line).map(l=><article className={'line-identity '+(l.visualIdentity??'none')} key={l.id}><h3>{l.title}</h3><p>{l.goalCount} {l.goalCount===1?'meta única':'metas únicas'} · Consolidación porcentual de línea pendiente.</p>{l.visualIdentity==='fucsia'&&<small>Tono hexadecimal oficial pendiente.</small>}</article>)}</div>
   {data.goals.filter(g=>line==='all'||g.lineId===line).map(g=><article key={g.id} className="compliance-goal">
    <header className="compliance-goal-heading"><span className="compliance-goal-code">{g.code}</span><h3>{g.title}</h3><p>{g.mode==='source-only'?'Fuente única seleccionada':'Consolidación de múltiples fuentes pendiente de fórmula'}</p></header>
    <div className="compliance-metrics">
     <div className="compliance-metric"><span className="compliance-metric-label">Aporte del trimestre · {data.period}</span><div className="compliance-metric-value"><strong>{value(g.activityContribution)}</strong><Light signal={g.signal}/></div><p>Aporte ponderado de las actividades de la fuente.</p></div>
     <div className="compliance-metric compliance-metric-annual"><span className="compliance-metric-label">Cumplimiento anual ponderado</span><div className="compliance-metric-value"><strong>{value(g.annualWeightedCompliance?.value??null)}</strong></div><p>Promedio de trimestres programados, ponderado por actividad.</p></div>
    </div>
    <div className="compliance-interpretation"><p>El cumplimiento anual ponderado no es el acumulado oficial al corte ni el resultado del indicador de la meta.</p><p><strong>Indicador de resultado:</strong> pendiente de medición explícita.</p></div>
    {g.sources.map((s,sourceIndex)=><section className="compliance-source" key={s.fichaId+'|'+s.goalId} aria-label={'Detalle de actividades de la fuente '+(sourceIndex+1)}>
     <div className="compliance-source-heading"><h4>Detalle por actividad{g.sources.length>1?' · Fuente '+(sourceIndex+1):''}</h4><span>{s.activities.length} {s.activities.length===1?'actividad':'actividades'}</span></div>
     {s.configurationIssues?.length?<p role="alert" className="compliance-alert">Los pesos de esta meta no suman 100 %; su aporte no se calcula.</p>:null}
     <div className="demo-table-wrap compliance-table-wrap" role="region" aria-label={'Resultados por actividad · '+data.period} tabIndex={0}><table className="compliance-table">
      <caption className="workspace-sr-only">Resultados del trimestre {data.period} y aporte anual ponderado por actividad</caption>
      <thead><tr><th scope="col">Actividad</th><th scope="col">Programado</th><th scope="col">Ejecutado</th><th scope="col">Peso</th><th scope="col">Cumplimiento<br/>trimestral</th><th scope="col">Aporte<br/>trimestral</th><th scope="col" className="compliance-annual-column">Aporte anual<br/>ponderado</th><th scope="col">Evidencias</th></tr></thead>
      <tbody>{s.activities.map(a=><tr key={a.activityId}>
       <th scope="row"><span className="compliance-activity-name">{a.description}</span><small>{a.unit}</small></th>
       <td>{a.programmed??'Sin programación'}</td><td>{a.attained??'Sin reporte cuantitativo'}</td><td>{a.weight} %</td>
       <td><span className="compliance-cell-signal">{value(a.quarter.ratio)} <Light signal={a.quarterSignal}/></span><small>Con tope del 100 %: {value(a.quarter.excel)}</small></td>
       <td>{value(a.quarter.general)}{a.quarter.issues.length>0&&<details className="compliance-cell-details"><summary>Detalle del cálculo</summary><small>{a.quarter.issues.map(issue=>({SIN_REPORTE:'Sin cantidad reportada',SIN_PROGRAMACION:'Sin programación',DIVISION_CERO_EXCEL_IFERROR_CERO:'La cantidad programada es cero',PESOS_META_DISTINTOS_100:'Los pesos no suman 100 %'} as Record<string,string>)[issue]??'Información insuficiente para este cálculo').join(' · ')}</small></details>}</td>
       <td className="compliance-annual-column"><strong>{value(a.annual.value)}</strong></td>
       <td className="compliance-evidence">{a.evidenceStates.length?a.evidenceStates.map((e,i)=><span key={i}>{e.declared} {e.declared===1?'referencia':'referencias'}</span>):'Resumen no disponible'}</td>
      </tr>)}</tbody>
     </table></div>
     <p className="compliance-table-note">El aporte anual promedia solo trimestres programados, incluidos los futuros, y limita cada razón trimestral al 100 %. {institutional?'Consulta la verificación individual de archivos en Evidencias.':'Las referencias declaradas no acreditan archivos verificados.'}</p>
     {diagnosticsEnabled()&&<details className="compliance-trace"><summary>Ver identificadores de la fuente</summary><dl><div><dt>Ficha</dt><dd><code>{s.fichaId}</code></dd></div><div><dt>Meta de origen</dt><dd><code>{s.goalId}</code></dd></div></dl></details>}
    </section>)}
    {diagnosticsEnabled()&&<details className="compliance-trace"><summary>Trazabilidad de la meta</summary><dl><div><dt>Identificador</dt><dd><code>{g.id}</code></dd></div><div><dt>Fuente seleccionada</dt><dd>{g.measurementSource?<><code>{g.measurementSource.fichaId}</code><br/><code>{g.measurementSource.goalId}</code></>:'No seleccionada'}</dd></div></dl></details>}
   </article>)}
   <details className="compliance-method"><summary>Cómo interpretar estos resultados</summary><p>El aporte trimestral se obtiene de la ejecución sobre lo programado, multiplicada por el peso. La regla general no limita el sobrecumplimiento. Para el cálculo anual ponderado, cada razón trimestral se limita al 100 %.</p><p>Los límites 20, 70 y 80 pertenecen provisionalmente al intervalo superior. Más de 100 % no recibe color hasta definir su tratamiento.</p><p>El consolidado institucional y el acumulado oficial al corte requieren la regla aprobada por Planeación.</p>{diagnosticsEnabled()&&<p>Versión de configuración: <code>{data.version}</code>.</p>}</details>
  </>}
 </section>;
}