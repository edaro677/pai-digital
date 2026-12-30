import {createCircuitFixture} from '../../simulation/circuit/fixture.mjs';
const coreRoot=new URL('../../.local-build/',import.meta.url),at='2026-12-30T14:00:00.000Z';
export const setup=()=>createCircuitFixture({coreRoot,at});
export const report=h=>Object.values(h.work.snapshot().reports)[0];
export const invoke=(h,role,command,extra={})=>h.service.execute(h.identity(role),report(h).id,{key:'test:'+crypto.randomUUID(),expectedVersion:report(h).version,command,...extra});
export const documentOwner=(h,index)=>({reportId:report(h).id,fichaId:h.fichaId,period:'2027-Q1',activityId:index===undefined?null:h.activityIds[index]});
export async function attach(h,index=0){const evidence=await h.documents.put({key:'document:'+crypto.randomUUID(),owner:documentOwner(h,index),name:'Soporte de prueba.txt',mediaType:'text/plain',bytes:Buffer.from('Documento sintético de prueba '+index)});await invoke(h,'gestor',{action:'attach',activityId:h.activityIds[index],evidence});return evidence;}
export async function submitted(h){await attach(h,0);await attach(h,1);return invoke(h,'gestor',{action:'submit',note:'Entrega sintética completa'});}
export async function reviewing(h){await submitted(h);await invoke(h,'planeacion',{action:'begin-review',note:'Inicio de revisión'});}
export async function validated(h){await reviewing(h);for(const activityId of h.activityIds.slice(0,2))await invoke(h,'planeacion',{action:'validate-item',activityId,note:'Actividad revisada'});await invoke(h,'planeacion',{action:'validate',note:'Revisión consolidada satisfactoria'});}
export const fullScope=h=>h.activityIds.slice(0,2).map(activityId=>({activityId,fields:['quantity','narrative','difficulties','evidence']}));
export async function returned(h){await reviewing(h);await invoke(h,'planeacion',{action:'observe',activityId:h.activityIds[0],fields:['narrative'],note:'Aclarar el resultado reportado'});await invoke(h,'planeacion',{action:'return',note:'Corregir los elementos autorizados',until:'2027-01-01T14:00:00.000Z',scope:fullScope(h)});}
