import {Search,RotateCcw,Info} from 'lucide-react';
import {technicalState} from './viewModel';
export function SearchField({label,value,onChange,placeholder}:{label:string;value:string;onChange:(value:string)=>void;placeholder?:string}){
  return <label className="workspace-search"><span>{label}</span><span className="workspace-search-input"><Search size={17}/><input type="search" value={value} onChange={event=>onChange(event.target.value)} placeholder={placeholder??'Buscar por nombre o identificador…'}/></span></label>;
}
export function FieldError({name,errors}:{name:string;errors:Record<string,string>}){
  return errors[name]?<span id={'error-'+name} className="workspace-field-error" role="alert">{errors[name]}</span>:null;
}
export function NoResults({onReset}:{onReset:()=>void}){
  return <div className="workspace-no-results"><Search size={24}/><strong>No hay coincidencias con estos filtros</strong><p>Prueba otro texto o limpia los filtros. La búsqueda solo utiliza datos ya autorizados.</p><button className="demo-secondary" onClick={onReset}><RotateCcw size={14}/> Limpiar filtros</button></div>;
}
export function StateBadge({state}:{state:string}){return <span className={'workspace-state '+(state==='poc-draft'?'draft':'blocked')}>{technicalState(state)}</span>;}
export function InstitutionalStates({states}:{states:readonly string[]}){
  return <section className="demo-card workspace-states"><h2>Vocabulario del proceso institucional</h2><p><Info size={15}/> Estos nombres están definidos en el dominio. No son transiciones habilitadas ni estados asignados al borrador.</p><ul>{states.map(state=><li key={state}>{state}</li>)}</ul><p>El estado actual del registro sigue siendo técnico. La secuencia, los permisos, las devoluciones y los cierres requieren reglas institucionales aprobadas.</p></section>;
}
