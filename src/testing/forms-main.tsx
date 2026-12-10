import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import PlanningWorkspace from '../features/planning-workspace/PlanningWorkspace';
import {createControlledApi} from './controlledApi';
import type {SimulatedStatus} from './controlledApi';
import '../styles.css';

function ControlledForms(){
  const [api,setApi]=useState(createControlledApi),[generation,setGeneration]=useState(0);
  const [status,setStatus]=useState<SimulatedStatus>(500),[notice,setNotice]=useState('');
  return <><section className="surface" aria-label="Controles de prueba sin red"><h1>Formularios institucionales · prueba con dobles</h1>
    <p>Datos sintéticos en memoria. Sin MSAL, Bearer, HTTP, SQL ni archivos reales. No valida identidad institucional ni habilita la escritura del cliente real.</p>
    <div className="demo-actions"><label>Error simulado de la próxima escritura <select aria-label="Error simulado" value={status} onChange={event=>setStatus(Number(event.target.value) as SimulatedStatus)}>{[400,401,403,404,409,500].map(code=><option key={code} value={code}>{code}</option>)}</select></label>
      <button onClick={()=>{api.failNext(status);setNotice('Error '+status+' preparado, sin escritura.');}}>Preparar error</button>
      <button onClick={()=>{api.failNext(0,true);setNotice('Se perderá la próxima respuesta después de escribir solo en el doble. Recuperar conservará la clave.');}}>Simular respuesta perdida</button>
      <button onClick={()=>{const report=api.snapshot().reports[0];if(report){api.simulateConcurrentUpdate(report.id);setNotice('Versión del primer reporte cambiada solo en el doble.');}else setNotice('Primero guarda un borrador de prueba.');}}>Simular cambio concurrente</button>
      <button onClick={()=>{if(window.confirm('¿Descartar todos los datos sintéticos de esta prueba y comenzar otra?')){setApi(createControlledApi());setGeneration(value=>value+1);setNotice('Nueva prueba vacía; no se modificó ningún otro entorno.');}}}>Reiniciar datos de prueba</button>
    </div><p role="status">{notice}</p><a href="/">Volver al acceso institucional (escritura real bloqueada)</a></section>
    <PlanningWorkspace key={generation} embedded runtime={api.runtime} initialPage="Avances"/>
  </>;
}
const local=import.meta.env.DEV&&['127.0.0.1','localhost','[::1]'].includes(location.hostname);
createRoot(document.getElementById('root')!).render(local?<ControlledForms/>:<p>Los formularios con dobles están disponibles únicamente en desarrollo local.</p>);
