import type {WorkspacePage} from '../features/planning-workspace/viewModel';
export const canonicalSection=(name:string)=>({'Gestionar PAI':'Fichas','Reporte trimestral':'Registro de avances','Validación de avances':'Seguimiento'} as Record<string,string>)[name]??name;
export function institutionalPage(section:string):WorkspacePage|null{return ({Fichas:'Fichas','Actividades y metas':'Detalle','Registro de avances':'Avances',Evidencias:'Evidencias',Seguimiento:'Seguimiento',Dashboard:'Inicio'} as Record<string,WorkspacePage>)[canonicalSection(section)]??null;}
export const sectionForPage=(page:WorkspacePage)=>({Inicio:'Dashboard',Fichas:'Fichas',Detalle:'Actividades y metas',Avances:'Registro de avances',Evidencias:'Evidencias',Seguimiento:'Seguimiento',Reporte:'Seguimiento'})[page];
