import {useEffect,useState} from 'react';
import {request} from '../../demo/api';
import type {Activity,Evidence,Ficha,Report,ApiRequest} from '../../api/contracts';
import {dashboardSummary,readDashboardEvidence} from './dashboardModel';
import {fichaTitle} from './viewModel';

export default function DashboardPanel({fichas,selected,activities,reports,period,busy,onQuery,institutional=false,read=request,planningAvailable=false,documentVerificationAvailable=false}:{
  fichas:Ficha[];selected:Ficha|null;activities:Activity[];reports:Report[];period:string;busy:boolean;
  onQuery:(ficha:Ficha,period:string)=>void;institutional?:boolean;read?:ApiRequest;planningAvailable?:boolean;documentVerificationAvailable?:boolean;
}){
  const [fichaId,setFichaId]=useState(selected?.id??'');
  const [year,setYear]=useState(''),[quarter,setQuarter]=useState('');
  const [evidence,setEvidence]=useState<Evidence[]|null>(null),[evidenceError,setEvidenceError]=useState(false);
  useEffect(()=>{setFichaId(selected?.id??'');const parts=/^(\d{4})-Q([1-4])$/.exec(period);setYear(parts?.[1]??'');setQuarter(parts?.[2]??'');},[selected?.id,period]);
  const summary=dashboardSummary(selected?.id??'',period,activities,reports);
  useEffect(()=>{
    let active=true;setEvidence(null);setEvidenceError(false);
    void readDashboardEvidence(summary.reports,read).then(rows=>{if(active)setEvidence(rows);}).catch(()=>{if(active)setEvidenceError(true);});
    return()=>{active=false;};
  },[selected?.id,period,reports,activities,read]);
  const canonical=/^\d{4}-Q[1-4]$/.test(period);
  return <section className="dashboard-panel" aria-label="Dashboard de seguimiento">
    <section className="demo-card"><div className="demo-section-head"><div><span className="demo-kicker">{institutional?'DATOS DE LA API · ALCANCE AUTORIZADO':'DATOS SINTÉTICOS · MEMORIA'}</span><h2>Dashboard de seguimiento</h2></div><span className="demo-badge">Alcance autorizado</span></div>
      <p>Resultados de la ficha seleccionada en <strong>{period}</strong>. No representan el consolidado institucional ni porcentajes de cumplimiento.</p>
      <form className="dashboard-filters" onSubmit={event=>{event.preventDefault();const ficha=fichas.find(item=>item.id===fichaId);if(ficha)onQuery(ficha,canonical?year+'-Q'+quarter:period);}}>
        <label>Dependencia y ficha<select aria-label="Dependencia del Dashboard" value={fichaId} disabled={busy} onChange={event=>setFichaId(event.target.value)}>{fichas.map(item=><option key={item.id} value={item.id}>{item.dependencyId} · {institutional?'Ficha '+item.id:fichaTitle(item.id)}</option>)}</select></label>
        <label>Vigencia<input aria-label="Vigencia del Dashboard" type="number" min="1000" max="9999" required value={year} disabled={busy||!canonical} onChange={event=>setYear(event.target.value)}/></label>
        <label>Trimestre<select aria-label="Trimestre del Dashboard" value={quarter} disabled={busy||!canonical} onChange={event=>setQuarter(event.target.value)}>{!canonical&&<option value="">Periodo sin equivalencia trimestral</option>}{[1,2,3,4].map(item=><option key={item} value={item}>{'T'+item}</option>)}</select></label>
        <label>Línea estratégica<select disabled aria-label="Línea estratégica del Dashboard"><option>{planningAvailable?'Consultar en Cumplimiento ponderado':'Pendiente de catálogo y relaciones'}</option></select></label>
        <button className="demo-secondary" disabled={busy||!fichaId}>Consultar Dashboard</button>
      </form><p className="demo-muted">Los filtros se aplican al consultar. Solo se ofrecen fichas devueltas por la API para esta identidad. La vigencia corresponde al periodo consultado, no a un catálogo institucional aprobado.</p>
    </section>
    <section className="demo-stats" aria-label="Indicadores del Dashboard">
      <article><small>Avance institucional</small><strong>—</strong><span>Pendiente: metas medibles y ponderaciones aprobadas.</span></article>
      <article><small>Actividades con reporte</small><strong>{summary.reportedActivities} / {summary.activities.length}</strong><span>Presencia de registro; no mide cumplimiento.</span></article>
      <article><small>Borradores del periodo</small><strong>{summary.drafts}</strong><span>Estado técnico; no es validación de Planeación.</span></article>
      <article><small>Referencias declaradas</small><strong>{evidenceError?'No disponible':evidence===null?'…':evidence.length}</strong><span>{evidenceError?'Falló la consulta; no se interpreta como cero.':documentVerificationAvailable?'Referencias SQL; verificación individual en Evidencias. Envío bloqueado.':'Metadatos declarados; archivos y validez sin verificar.'}</span></article>
    </section>
    {evidenceError&&<p className="demo-message error" role="alert">No se pudo consultar el estado de evidencias. No se muestran resultados alternativos.</p>}
    <div className="demo-two"><section className="demo-card"><h2>Avance por líneas estratégicas</h2><p>{planningAvailable?'El catálogo, la programación y los pesos SQL se consultan en Cumplimiento ponderado y metas compartidas. El porcentaje de línea requiere su fórmula aprobada.':'Pendiente de integración: el contrato actual no relaciona actividades con líneas ni incluye programación, pesos o avance esperado. Las metas ilustrativas no se usan para calcular indicadores.'}</p></section>
      <section className="demo-card"><h2>Estado de evidencias</h2><p><strong>{evidence===null||evidenceError?'Sin confirmar':evidence.length}</strong> referencias declaradas en los reportes consultados.</p><p>{documentVerificationAvailable?'La verificación de cada archivo está disponible en Evidencias. Este resumen no agrega verificaciones ni habilita el envío.':'Archivo verificado y evidencia válida para envío: pendientes de integración. No se calcula un porcentaje de evidencias completas.'}</p></section></div>
    <section className="demo-card"><h2>Seguimiento por dependencia</h2><p>Una ficha seleccionada; no se agregan datos de dependencias no consultadas ni se amplían permisos.</p><div className="demo-table-wrap"><table><thead><tr><th>Dependencia</th><th>Ficha</th><th>Actividades</th><th>Con reporte</th><th>Cumplimiento</th></tr></thead><tbody>{selected?<tr><td>{selected.dependencyId}</td><td>{institutional?'Ficha '+selected.id:fichaTitle(selected.id)}</td><td>{summary.activities.length}</td><td>{summary.reportedActivities}</td><td>Pendiente de fórmula aprobada</td></tr>:<tr><td colSpan={5}>No hay ficha autorizada seleccionada.</td></tr>}</tbody></table></div></section>
    <section className="demo-card"><h2>Semáforo de registro de avances</h2><p>Señales informativas, sin umbrales institucionales: ámbar = sin reporte; azul = borrador; gris = otro estado técnico. No califican cumplimiento ni aprobación.</p><div className="demo-table-wrap"><table><thead><tr><th>Actividad</th><th>Periodo</th><th>Señal de registro</th></tr></thead><tbody>{summary.activities.length===0?<tr><td colSpan={3}>No hay actividades en la ficha consultada.</td></tr>:summary.activities.map(item=>{const rows=summary.reports.filter(row=>row.activityId===item.id);const signal=rows.length===0?'missing':rows.every(row=>row.state==='poc-draft')?'draft':'unknown';return <tr key={item.id}><td>{item.description}</td><td>{period}</td><td><span className={'dashboard-signal '+signal}>{signal==='missing'?'Sin reporte':signal==='draft'?'Borrador registrado':'Estado técnico por revisar'}</span></td></tr>;})}</tbody></table></div></section>
  </section>;
}
