import {useEffect,useState} from 'react';
import {PanelLeftClose,PanelLeftOpen,ShieldCheck,X} from 'lucide-react';
import type {Section} from '../../types/navigation';
type Props={active:string;collapsed:boolean;mobileOpen:boolean;sections:Section[];onToggleCollapsed:()=>void;onCloseMobile:()=>void;navigate:(name:string)=>void};
export default function Sidebar({active,collapsed,mobileOpen,sections,onToggleCollapsed,onCloseMobile,navigate}:Props){
 const [narrow,setNarrow]=useState(false);
 useEffect(()=>{const query=matchMedia('(max-width: 900px)'),sync=()=>setNarrow(query.matches);sync();query.addEventListener('change',sync);return()=>query.removeEventListener('change',sync);},[]);
 return <aside id="primary-navigation" className={'sidebar '+(mobileOpen?'mobile-open':'')} aria-label="Navegación principal" inert={narrow&&!mobileOpen} role={narrow&&mobileOpen?'dialog':undefined} aria-modal={narrow&&mobileOpen?true:undefined}>
  <div className="brand"><div className="brand-copy"><strong>María Cano</strong><span>Fundación Universitaria</span></div><button type="button" className="collapse-button" aria-label={collapsed?'Expandir menú':'Contraer menú'} aria-expanded={!collapsed} onClick={onToggleCollapsed}>{collapsed?<PanelLeftOpen size={19}/>:<PanelLeftClose size={19}/>}</button><button type="button" className="mobile-close" onClick={onCloseMobile} aria-label="Cerrar menú"><X size={21}/></button></div>
  <div className="product-identity"><div><strong>PAI Digital</strong><span>Plan de Acción Institucional</span></div></div>
  <p className="nav-label">MI ESPACIO DE TRABAJO</p>
  <nav className="side-nav" aria-label="Módulos">{sections.map(s=><button type="button" title={collapsed?s.name:undefined} key={s.name} onClick={()=>navigate(s.name)} aria-current={active===s.name?'page':undefined} className={'nav-item '+(active===s.name?'active':'')}><s.icon size={20} strokeWidth={1.8} aria-hidden="true"/><span>{s.name}</span></button>)}</nav>
  <div className="sidebar-bottom"><div className="sidebar-info"><ShieldCheck size={20} aria-hidden="true"/><div><strong>Acceso institucional</strong><span>Cuenta de Microsoft 365</span></div></div><div className="sidebar-footer">Fundación Universitaria María Cano</div></div>
 </aside>;
}
