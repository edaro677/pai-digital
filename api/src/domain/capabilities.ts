/** Functional PAI roles; neither Entra authentication nor database roles. */
import type {FichaId,UserId,UtcInstant} from './types.js';
export const institutionalRoles=Object.freeze(['gestor','planeacion','lider-linea','vicerrectoria','rectoria','consulta-abierta','consulta-restringida','sistemas'] as const);
export type InstitutionalRole=typeof institutionalRoles[number];
export interface AssignmentProposal {readonly id:string;readonly fichaId:FichaId;readonly userId:UserId;readonly role:InstitutionalRole;readonly validFrom:UtcInstant;readonly validUntil:UtcInstant;readonly requestedBy:UserId;readonly requestedAt:UtcInstant;readonly justification:string;readonly status:'pending-approval';readonly grantsApplied:false}
export type PlanningCapability='consultar'|'consolidado'|'formular'|'borrador'|'observar'|'devolver'|'validar'|'socializar'|'cerrar'|'solicitar-reapertura'|'proponer-asignacion'|'diagnostico-tecnico';
const matrix:Record<InstitutionalRole,readonly PlanningCapability[]>={
  gestor:['consultar','borrador'],planeacion:['consultar','consolidado','formular','observar','devolver','validar','socializar','cerrar','proponer-asignacion'],
  'lider-linea':['consultar','consolidado','observar','devolver','solicitar-reapertura'],
  vicerrectoria:['consultar','consolidado'],rectoria:['consultar','consolidado'],
  'consulta-abierta':['consultar'],'consulta-restringida':['consultar'],sistemas:['diagnostico-tecnico'],
};
export function roleCapabilities(role:InstitutionalRole):readonly PlanningCapability[]{return Object.freeze([...(institutionalRoles.includes(role)?matrix[role]:[])]);}
// Consolidated access still requires an explicit ficha set, never tenant-wide by role alone.
