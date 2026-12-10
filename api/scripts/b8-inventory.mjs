// Pure observer/cleanup verifier. No SQL connection, filesystem writes or process entrypoint.
import {createHash} from 'node:crypto';
import {draftScope as p} from '../.local-build/composition/localDraftTrial.js';
import {entityId,utcInstant,version,requestFingerprint,correlationId} from '../.local-build/domain/types.js';
import {reportSnapshot} from '../.local-build/infrastructure/sql/codecs.js';
import {canonical} from '../.local-build/infrastructure/sql/progressCodecs.js';
export const tables=Object.freeze(['users','dependencies','fichas','activities','assignments','reports','audit','idempotency']);
function reject(){const e=new Error('B8_INVENTORY_MISMATCH');delete e.stack;throw e;}
const requireThat=v=>{if(!v)reject();};
const keys=(v,names)=>{requireThat(v&&typeof v==='object');exact(Object.keys(v).sort(),[...names].sort());};
const digest=v=>createHash('sha256').update(canonical(v),'utf8').digest('hex');
function exact(a,b){requireThat(canonical(a)===canonical(b));}
function unversioned(row){version(row.version);const {version:_,...body}=row;return body;}
function sorted(rows){return [...rows].sort((a,b)=>a.id.localeCompare(b.id));}
export function inspectDraftInventory(snapshot,privateConfig,expected){
 try{
  requireThat(privateConfig.tenantId===p.tenantId);entityId('directory-object',privateConfig.objectId);
  const from=utcInstant(privateConfig.validFrom),until=utcInstant(privateConfig.validUntil);
  requireThat(from<until&&Date.parse(until)-Date.parse(from)<=3600000);
  requireThat(Object.keys(snapshot).length===8&&tables.every(t=>Array.isArray(snapshot[t])));
  const stages={parents:0,created:1,updated:2},n=stages[expected.stage];requireThat(n!==undefined);
  const counts={users:1,dependencies:1,fichas:2,activities:1,assignments:2,reports:n?1:0,audit:n,idempotency:n};
  for(const t of tables){requireThat(snapshot[t].length===counts[t]);requireThat(new Set(snapshot[t].map(r=>r.id)).size===counts[t]);}
  exact(snapshot.users.map(unversioned),[{id:p.userId,tenantId:p.tenantId,directoryObjectId:privateConfig.objectId,alias:'Usuario de ensayo B8',enabled:true}]);
  exact(snapshot.dependencies.map(unversioned),[{id:p.dependencyId,label:'Dependencia sintetica B8'}]);
  exact(sorted(snapshot.fichas.map(unversioned)),sorted([{id:p.fichaId,dependencyId:p.dependencyId,cycleLabel:'Ciclo sintetico B8'},
   {id:p.deniedFichaId,dependencyId:p.dependencyId,cycleLabel:'Ciclo sintetico B8 negativo'}]));
  exact(snapshot.activities.map(unversioned),[{id:p.activityId,fichaId:p.fichaId,description:'Actividad sintetica B8: á 😀'}]);
  exact(sorted(snapshot.assignments.map(unversioned)),sorted([['poc:read',p.readAssignment],['poc:edit-report',p.editAssignment]].map(([capability,id])=>({id,userId:p.userId,fichaId:p.fichaId,capability,enabled:true,validFrom:from,validUntil:until}))));
  const within=t=>{utcInstant(t);requireThat(from<t&&t<until);};
  const report=r=>{const decoded=reportSnapshot.decode(JSON.stringify(r));exact(decoded,r);requireThat(r.id===expected.reportId&&r.activityId===p.activityId&&r.period===p.period&&r.state==='poc-draft'&&r.createdBy===p.userId&&r.updatedBy===p.userId);within(r.createdAt);within(r.updatedAt);requireThat(r.createdAt<=r.updatedAt);};
  if(n){
   entityId('report',expected.reportId);version(expected.createdVersion);if(n===2){version(expected.updatedVersion);requireThat(expected.updatedVersion!==expected.createdVersion);}
   const current=snapshot.reports[0];report(current);
   const creation=snapshot.audit.find(e=>e.change.action==='poc:report-created');requireThat(creation);
   const first=creation.change.after;report(first);requireThat(creation.change.before===null&&first.version===expected.createdVersion);
   requireThat(first.quantity===p.create.quantity&&first.narrative===p.create.narrative&&first.createdAt===first.updatedAt);
   const latest=n===2?snapshot.audit.find(e=>e.change.action==='poc:report-updated'):creation;requireThat(latest);
   if(n===2){exact(latest.change.before,first);report(latest.change.after);exact(latest.change.after,current);
    requireThat(current.version===expected.updatedVersion&&current.createdAt===first.createdAt&&current.quantity===p.update.quantity&&current.narrative===p.update.narrative);
   }else exact(current,first);
   for(const e of snapshot.audit){keys(e,['id','actorId','occurredAt','correlationId','change']);keys(e.change,['action','before','after']);entityId('audit-event',e.id);correlationId(e.correlationId);requireThat(e.actorId===p.userId&&e.occurredAt===e.change.after.updatedAt);}
   for(const [op,key,event] of [['poc:create-report',p.createKey,creation],...(n===2?[['poc:update-report',p.updateKey,latest]]:[])]){
    const record=snapshot.idempotency.find(i=>i.scope.operation===op);requireThat(record);keys(record,['id','scope','requestFingerprint','state','createdAt','completedAt','outcome','version']);keys(record.outcome,['report','auditEventId']);entityId('idempotency-record',record.id);version(record.version);requestFingerprint(record.requestFingerprint);
    exact(record.scope,{actorId:p.userId,operation:op,key});requireThat(record.state==='poc:completed'&&record.createdAt===event.occurredAt&&record.completedAt===event.occurredAt&&record.outcome.auditEventId===event.id);
    exact(record.outcome.report,event.change.after); // Historical snapshot, never reconstructed from current.
   }
  }
  const safeParents={...snapshot,users:snapshot.users.map(({tenantId,directoryObjectId,...r})=>r)};
  return Object.freeze({stage:expected.stage,rowCounts:counts,totalRows:Object.values(counts).reduce((a,b)=>a+b,0),
   inventorySha256:digest(safeParents)}); // No personal identifier included in the returned manifest.
 }catch{reject();}
}
export function requireCleanupManifest(snapshot,privateConfig,expected,manifest){
 const checked=inspectDraftInventory(snapshot,privateConfig,expected);
 requireThat(manifest?.stage===checked.stage&&manifest.inventorySha256===checked.inventorySha256);
 return checked;
}
