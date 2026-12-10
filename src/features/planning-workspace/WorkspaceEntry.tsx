import {lazy,Suspense,useState} from 'react';
import type {WorkspacePage} from './viewModel';
const Workspace=lazy(()=>import('./PlanningWorkspace'));
export default function WorkspaceEntry({initialPage='Inicio'}:{initialPage?:WorkspacePage}){
  const [accepted,setAccepted]=useState(false),[opened,setOpened]=useState(false);
  const local=import.meta.env.DEV&&['127.0.0.1','localhost'].includes(window.location.hostname);
  if(!local)return <section className="surface"><h2>Espacio funcional de laboratorio</h2><p>Disponible únicamente en desarrollo local. El acceso institucional y los datos reales no se sustituyen por una demostración.</p></section>;
  if(opened)return <Suspense fallback={<p role="status">Cargando espacio funcional…</p>}><Workspace embedded initialPage={initialPage}/></Suspense>;
  return <section className="surface"><span className="overline">DEMOSTRACIÓN LOCAL · MEMORIA</span><h2>Recorrido funcional de Planeación</h2><p>Fichas, avances, referencias y auditoría usan los controladores existentes con datos sintéticos. Este espacio comparte el mismo código que demo.html.</p><p>Tu sesión institucional no se utiliza para conceder permisos sobre estos datos. La identidad del recorrido es de laboratorio; no hay SQL ni archivos verificados.</p><label style={{display:'flex',gap:10,alignItems:'center',margin:'20px 0'}}><input type="checkbox" checked={accepted} onChange={event=>setAccepted(event.target.checked)}/> Entiendo que trabajaré con datos sintéticos en memoria.</label><button className="auth-button" disabled={!accepted} onClick={()=>setOpened(true)}>Abrir espacio de demostración</button></section>;
}
