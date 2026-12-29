// Pure preview; real object IDs only enter via the existing validated private capture pipe.
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {entityId,utcInstant} from '../.local-build/domain/types.js';
import {validateCatalog,weightFindings} from '../.local-build/domain/formulation.js';
import {validatePortfolio} from '../.local-build/domain/portfolio.js';
import {documentaryRetention} from '../.local-build/domain/quarterHistory.js';
import {semaphoreIntervals} from '../.local-build/domain/compliance.js';
export function prepareInstitutionalPilot(captures,now=Date.now()){
 if(!Array.isArray(captures)||captures.length!==2)throw Error('TWO_VALIDATED_IDENTITIES_REQUIRED');
 for(const c of captures){if(c.enabled!=='L8E4_R01'||c.mode!=='write'||c.tenantId!=='9c6cb0e9-1c0e-4137-ac54-6ba138984ef2'||Date.parse(c.validUntil)<=now||Date.parse(c.validFrom)>now)throw Error('VALIDATED_CAPTURE_EXPIRED');entityId('directory-object',c.objectId);}
 if(captures[0].objectId===captures[1].objectId)throw Error('DISTINCT_INSTITUTIONAL_ACCOUNTS_REQUIRED');
 const prefix='pilot-2027-t1',ficha=prefix+'-ficha',goal=prefix+'-meta',activityIds=[prefix+'-actividad-1',prefix+'-actividad-2'];
 const from=new Date(now-60000).toISOString(),until=new Date(now+48*60*60000).toISOString();utcInstant(from);utcInstant(until);
 const users=captures.map((c,i)=>({id:prefix+(i===0?'-planeacion':'-gestor'),tenantId:c.tenantId,objectId:c.objectId,alias:i===0?'Administrador funcional del piloto':'Gestor del piloto',role:i===0?'planeacion':'gestor'}));
 const configuration={approvalReference:'PENDING_INVENTORY_APPROVAL',tenantId:captures[0].tenantId,fichaId:ficha,activityIds,goalId:goal,period:'2027-Q1',validFrom:from,validUntil:until,draftWritesAuthorized:true,planningWritesAuthorized:true,
  bindings:users.map(u=>({tenantId:u.tenantId,objectId:u.objectId,userId:u.id,role:u.role,fichaIds:[ficha],enabled:true,validFrom:from,validUntil:until}))};
 const catalog={fichaId:ficha,year:2027,line:'Línea estratégica sintética del piloto',initiative:'Iniciativa sintética de presentación',commitment:'Compromiso sintético de prueba',responsibleIds:[users[1].id],
  goals:[{id:goal,code:'PILOTO-2027-T1',title:'Meta sintética del piloto',indicator:'Cantidad de productos sintéticos completados',unit:'cantidad'}],
  activities:activityIds.map(id=>({activityId:id,goalId:goal,weight:'50',quarters:['2',null,null,null],expectedProduct:'Producto sintético de presentación',budget:'0',source:'Fuente sintética del piloto'})),
  closes:['2027-03-31T23:59:00.000Z','2027-06-30T23:59:00.000Z','2027-09-30T23:59:00.000Z','2027-12-31T23:59:00.000Z'],history:[]};
 const {fichaId:_,history:__,...input}=catalog;validateCatalog(input);if(weightFindings(input).length)throw Error('PILOT_WEIGHTS_INVALID');
 const source={fichaId:ficha,goalId:goal};
 const portfolio={year:2027,lines:[{id:prefix+'-linea',title:catalog.line,visualIdentity:'azul'}],initiatives:[{id:prefix+'-iniciativa',lineId:prefix+'-linea',kind:'proyecto',title:catalog.initiative}],
  goals:[{id:goal,code:'PILOTO-2027-T1',title:catalog.goals[0].title,indicator:catalog.goals[0].indicator,lineId:prefix+'-linea',initiativeId:prefix+'-iniciativa',sources:[source],mode:'source-only',measurementSource:source}],
  semaphoreConvention:'upper-provisional',calculationPolicy:'general-20261211-with-excel2026-comparison',semaphorePolicy:{version:'planeacion-20261211',intervals:semaphoreIntervals},retentionPolicy:documentaryRetention,history:[]};
 const {history:___,...portfolioInput}=portfolio;validatePortfolio(portfolioInput);
 const inventory={InstitutionalUsers:2,Dependencies:1,Fichas:1,Activities:2,AccessAssignments:3,ActivityGoals:2,PlanningCatalogs:1,PlanningPortfolios:1};
 const plan={configuration,users,dependency:{id:prefix+'-dependencia',label:'Dependencia sintética del piloto'},cycleLabel:'Piloto sintético 2027-T1',catalog,portfolio,inventory,totalRows:13,activation:false};
 const digest=createHash('sha256').update(JSON.stringify(plan)).digest('hex');
 return {...plan,digest};
}
export function verifyInstitutionalPilotPlan(plan,now=Date.now()){
 const {digest,...content}=plan??{};
 if(typeof digest!=='string'||!/^[a-f0-9]{64}$/.test(digest)||createHash('sha256').update(JSON.stringify(content)).digest('hex')!==digest)throw Error('PILOT_DIGEST_CHANGED');
 const c=content.configuration,prefix='pilot-2027-t1';
 if(content.activation!==false||content.totalRows!==13||c?.tenantId!=='9c6cb0e9-1c0e-4137-ac54-6ba138984ef2'||c.fichaId!==prefix+'-ficha'||c.goalId!==prefix+'-meta'||c.period!=='2027-Q1'||c.approvalReference!=='PENDING_INVENTORY_APPROVAL'||c.draftWritesAuthorized!==true
  ||c.planningWritesAuthorized!==undefined&&c.planningWritesAuthorized!==true||JSON.stringify(c.activityIds)!==JSON.stringify([prefix+'-actividad-1',prefix+'-actividad-2'])||Date.parse(c.validUntil)<=now||Date.parse(c.validUntil)-Date.parse(c.validFrom)!==48*60*60000+60000)throw Error('PILOT_PLAN_NOT_CANONICAL');
 if(JSON.stringify(content.inventory)!==JSON.stringify({InstitutionalUsers:2,Dependencies:1,Fichas:1,Activities:2,AccessAssignments:3,ActivityGoals:2,PlanningCatalogs:1,PlanningPortfolios:1})||content.dependency.id!==prefix+'-dependencia'||!Array.isArray(content.users)||content.users.length!==2||!Array.isArray(c.bindings)||c.bindings.length!==2)throw Error('PILOT_PLAN_NOT_CANONICAL');
 for(let i=0;i<2;i++){const u=content.users[i],role=i===0?'planeacion':'gestor';entityId('directory-object',u.objectId);if(u.tenantId!==c.tenantId||u.role!==role||u.id!==prefix+'-'+role||JSON.stringify(c.bindings[i])!==JSON.stringify({tenantId:u.tenantId,objectId:u.objectId,userId:u.id,role,fichaIds:[c.fichaId],enabled:true,validFrom:c.validFrom,validUntil:c.validUntil}))throw Error('PILOT_PLAN_NOT_CANONICAL');}
 if(content.users[0].objectId===content.users[1].objectId)throw Error('DISTINCT_INSTITUTIONAL_ACCOUNTS_REQUIRED');
 const {fichaId,history,...catalog}=content.catalog;if(fichaId!==c.fichaId||!Array.isArray(history)||history.length||catalog.activities.length!==2||catalog.activities.some((a,i)=>a.activityId!==c.activityIds[i]||a.goalId!==c.goalId)||catalog.responsibleIds.length!==1||catalog.responsibleIds[0]!==content.users[1].id)throw Error('PILOT_PLAN_NOT_CANONICAL');validateCatalog(catalog);if(weightFindings(catalog).length)throw Error('PILOT_WEIGHTS_INVALID');
 const {history:portfolioHistory,...portfolio}=content.portfolio;if(!Array.isArray(portfolioHistory)||portfolioHistory.length)throw Error('PILOT_PLAN_NOT_CANONICAL');validatePortfolio(portfolio);
 return {status:'VERIFIED_PRIVATE_PLAN',digest,rows:13,activation:false,personalIdentifiersDisplayed:false,writes:0};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{if(process.argv.length!==3||!['--private-preview','--verify-private'].includes(process.argv[2])||process.stdin.isTTY)throw Error();let raw='';for await(const chunk of process.stdin){raw+=chunk;if(Buffer.byteLength(raw)>32768)throw Error();}const plan=process.argv[2]==='--private-preview'?prepareInstitutionalPilot(JSON.parse(raw)):verifyInstitutionalPilotPlan(JSON.parse(raw));raw='';console.log(JSON.stringify(plan));}
 catch(error){const known=['TWO_VALIDATED_IDENTITIES_REQUIRED','VALIDATED_CAPTURE_EXPIRED','DISTINCT_INSTITUTIONAL_ACCOUNTS_REQUIRED','PILOT_WEIGHTS_INVALID'];console.log(JSON.stringify({status:'FAILED',category:'PRIVATE_PILOT_PREVIEW_REJECTED',technicalCode:known.includes(error?.message)?error.message:'PREVIEW_FORMAT_NOT_CONFIRMED',personalIdentifiersDisplayed:false,writes:0}));process.exitCode=1;}
}
