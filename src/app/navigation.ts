import {House,FolderOpen,ListChecks,ClipboardList,Files,History,ChartNoAxesCombined} from 'lucide-react';import type {Section} from '../types/navigation';
export const sections:Section[]=[
 {name:'Inicio',icon:House,eyebrow:'Tu espacio',description:'Accede a tus fichas, actividades y avances del Plan de Acción Institucional.'},
 {name:'Fichas',icon:FolderOpen,eyebrow:'Planeación',description:'Selecciona una ficha para consultar sus metas o continuar la formulación.'},
 {name:'Actividades y metas',icon:ListChecks,eyebrow:'Formulación',description:'Consulta las metas y organiza actividades, pesos y programación trimestral.'},
 {name:'Registro de avances',icon:ClipboardList,eyebrow:'Reporte trimestral',description:'Registra las cantidades ejecutadas, los logros y las dificultades del periodo.'},
 {name:'Evidencias',icon:Files,eyebrow:'Soportes',description:'Adjunta y consulta los documentos que respaldan cada avance.'},
 {name:'Seguimiento',icon:History,eyebrow:'Trazabilidad',description:'Consulta los avances guardados, sus evidencias y el historial de cambios.'},
 {name:'Dashboard',icon:ChartNoAxesCombined,eyebrow:'Resultados',description:'Revisa la programación, los reportes y el cumplimiento de la ficha seleccionada.'},
];
