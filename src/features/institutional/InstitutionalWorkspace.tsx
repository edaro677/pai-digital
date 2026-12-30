import {observeSessionExpiry} from '../../api/sessionLifecycle';
import {lazy,Suspense,useMemo,useState} from 'react';
import {useMsal} from '@azure/msal-react';
import type {AccountInfo} from '@azure/msal-browser';
import {createInstitutionalClient,institutionalConfiguration,createLocalDraftClient,bindLocalDraftRuntime} from '../../api/institutional';
import {checkedAccessToken} from '../../api/accessToken';
import {ApiError} from '../../api/errors';
import type {WorkspaceRuntime} from '../../api/contracts';
import {institutionalPage,sectionForPage} from '../../app/workspaceNavigation';
import {diagnosticsEnabled} from '../planning-workspace/presentation';
import {checkReadTrial} from './readTrialCheck';
import {draftTrialPlan,checkDraftReadScope} from './draftTrialPlan';
import type {ApiRequest} from '../../api/contracts';
import DocumentTrialPanel from './DocumentTrialPanel';
import {createFormulationAutonomyRuntime} from '../../api/formulationAutonomy';
import {createInstitutionalPilotRuntime} from '../../api/institutionalPilot';
const Workspace=lazy(()=>import('../planning-workspace/PlanningWorkspace'));
export {institutionalPage} from '../../app/workspaceNavigation';
export default function InstitutionalWorkspace({section,account,navigate}:{section:string;account:AccountInfo;navigate:(section:string)=>void}){
  const {instance}=useMsal();const [ready,setReady]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false),[renewalRequired,setRenewalRequired]=useState(false);
  const [draftClient,setDraftClient]=useState<ApiRequest|null>(null);
  const [pilotRuntime,setPilotRuntime]=useState<WorkspaceRuntime|null>(null);
  const page=institutionalPage(section);
  const localTests=diagnosticsEnabled()&&['127.0.0.1','localhost','[::1]'].includes(location.hostname);
  const [trialResult,setTrialResult]=useState(''),[trialBusy,setTrialBusy]=useState(false);
  const configured=useMemo(()=>{
    try{return {value:institutionalConfiguration(import.meta.env.VITE_PAI_API_BASE_URL,import.meta.env.VITE_PAI_API_SCOPE,import.meta.env.DEV)};}
    catch{return {value:null};}
  },[]);
  const runtime=useMemo<WorkspaceRuntime|null>(()=>{
    if(pilotRuntime)return pilotRuntime;
    if(!configured.value)return null;
    const config=configured.value;
    const read=draftClient??createInstitutionalClient(config,async()=>{
      const result=await instance.acquireTokenSilent({account,scopes:[config.scope]});
      return checkedAccessToken(result,account.homeAccountId); // No ID token or application token store.
    });
    const authenticatedRead:WorkspaceRuntime['request']=async(path,options)=>{
      try{return await read(path,options);}catch(failure){if(failure instanceof ApiError&&failure.status===401)setRenewalRequired(true);throw failure;}
    };
    const now=new Date(),period=draftClient?draftTrialPlan.period:now.getUTCFullYear()+'-Q'+(Math.floor(now.getUTCMonth()/3)+1);
    const result:WorkspaceRuntime={institutional:true,request:authenticatedRead,session:{mode:'institutional-api',actor:'Sesión institucional',period,institutionalAuthentication:true,
      sql:null,fileVerification:false,submissionEnabled:false,planningStates:[],permissions:draftClient?[{fichaId:'b8-20261028-r01-ficha',canRead:true,canEditReport:true}]:[],goals:[]}};
    return draftClient?bindLocalDraftRuntime(result,draftClient):result;
  },[configured,instance,account,draftClient,pilotRuntime]);
  async function connect(){
    if(!configured.value||busy)return;setBusy(true);setError('');
    try{const result=await instance.acquireTokenPopup({account,scopes:[configured.value.scope]});
      checkedAccessToken(result,account.homeAccountId);
      if(import.meta.env.VITE_PAI_FORMULATION_AUTONOMY==='1'){
        const autonomous=await createFormulationAutonomyRuntime(configured.value,async()=>checkedAccessToken(await instance.acquireTokenSilent({account,scopes:[configured.value!.scope]}),account.homeAccountId));setPilotRuntime(observeSessionExpiry(autonomous,()=>setRenewalRequired(true)));
      } else if(import.meta.env.VITE_PAI_INSTITUTIONAL_PILOT==='1'){
        const pilot=await createInstitutionalPilotRuntime(configured.value,async()=>checkedAccessToken(await instance.acquireTokenSilent({account,scopes:[configured.value!.scope]}),account.homeAccountId));
        setPilotRuntime(observeSessionExpiry(pilot,()=>setRenewalRequired(true)));
      }
      if(import.meta.env.DEV&&localTests&&import.meta.env.VITE_PAI_B9_DRAFT_TRIAL==='1'){
        const client=await createLocalDraftClient(configured.value,async()=>checkedAccessToken(await instance.acquireTokenSilent({account,scopes:[configured.value!.scope]}),account.homeAccountId),true);
        setDraftClient(()=>client);
      }
      setReady(true);setRenewalRequired(false);
    }catch(failure){setError(failure instanceof ApiError&&(failure.status===0||failure.status>=500)
      ?failure.message:'No se pudo autorizar el acceso. Comprueba que estés usando la cuenta institucional asignada e inténtalo de nuevo.');}finally{setBusy(false);}
  }
  return <div hidden={page===null}>
    {localTests&&ready&&section==='Evidencias'&&configured.value&&new URLSearchParams(location.search).get('document-trial')==='1'&&<DocumentTrialPanel token={async()=>checkedAccessToken(await instance.acquireTokenSilent({account,scopes:[configured.value!.scope]}),account.homeAccountId)}/>}
    {ready&&draftClient&&runtime&&<section className="surface" aria-label="Alcance local B9"><h2>Ensayo local B9 · comprobar acceso limitado</h2><p>Solo consultas autenticadas de recursos fuera del alcance. No crea datos ni amplía permisos.</p><button className="auth-button" disabled={trialBusy} onClick={async()=>{setTrialBusy(true);try{setTrialResult(JSON.stringify(await checkDraftReadScope(runtime.request),null,2));}catch{setTrialResult('{"status":"FAILED","category":"B9_SCOPE_NOT_CONFIRMED","writes":0}');}finally{setTrialBusy(false);}}}>Comprobar alcance B9 · solo lectura</button>{trialResult&&<pre role="status">{trialResult}</pre>}</section>}
    {localTests&&ready&&runtime&&new URLSearchParams(location.search).get('b7-read-check')==='1'&&<section className="surface" aria-label="Ensayo de lectura B7"><h2>Ensayo local B7 · solo lectura</h2><p>Usa tu sesión institucional y verifica los registros sintéticos autorizados. No concede permisos ni modifica datos.</p><button className="auth-button" disabled={trialBusy} onClick={async()=>{setTrialBusy(true);try{setTrialResult(JSON.stringify(await checkReadTrial(runtime.request),null,2));}catch{setTrialResult('{"status":"FAILED","category":"B7_READ_CHECK_NOT_CONFIRMED","writes":0}');}finally{setTrialBusy(false);}}}>Comprobar lectura B7 una vez</button>{trialResult&&<pre role="status">{trialResult}</pre>}</section>}
    {ready&&renewalRequired&&<section className="surface" aria-label="Renovar sesión"><h2>Tu sesión necesita renovarse</h2><p>Por seguridad, confirma de nuevo tu cuenta y pulsa Reconectar para volver a cargar la información. Tus datos guardados se conservan.</p><button className="auth-button" disabled={busy||page===null} onClick={()=>void connect()}>{busy?'Autorizando…':'Confirmar mi cuenta'}</button>{error&&<p role="alert">{error}</p>}</section>}
    {!configured.value?<section className="surface"><h2>Servicio pendiente de configuración</h2><p>Solicita al equipo de soporte que revise la conexión institucional. Tus datos no se han modificado.</p></section>
      :!ready?<section className="surface"><h2>Accede a tu espacio de trabajo</h2><p>Confirma tu cuenta Microsoft para consultar las fichas y acciones que tienes asignadas.</p><button className="auth-button" disabled={busy||page===null} onClick={()=>void connect()}>{busy?'Autorizando…':'Acceder a mis fichas'}</button>{error&&<p role="alert">{error}</p>}</section>
      :runtime&&<Suspense fallback={<p role="status">Cargando módulo institucional…</p>}><Workspace embedded runtime={runtime} initialPage={page??'Inicio'} onPageChange={next=>navigate(sectionForPage(next))}/></Suspense>}
    {localTests&&!pilotRuntime&&<p><a href="/forms-test.html" target="_blank" rel="noopener noreferrer">Abrir formularios con dobles locales · sin escritura real</a></p>}
  </div>;
}
