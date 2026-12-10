// Read-only preparation. Importing does not load local environment or perform I/O.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {loadEnv} from 'vite';
import {isGuid,validateConfiguration} from '../.local-build/infrastructure/identity/config.js';
const tenant='9c6cb0e9-1c0e-4137-ac54-6ba138984ef2',audience='aca30f77-872a-4cc5-a540-0a7547d95f53';
export const publicMetadataUrl='https://login.microsoftonline.com/'+tenant+'/v2.0/.well-known/openid-configuration';
/** Public application configuration only. No identity claims, credentials or tokens. */
export function prepareServerIdentityConfiguration(frontend){
  if(frontend.VITE_ENTRA_TENANT_ID?.toLowerCase()!==tenant||!isGuid(frontend.VITE_ENTRA_CLIENT_ID))throw new Error('SPA_CONFIGURATION_REQUIRED');
  return validateConfiguration({tenantId:tenant,audience,requiredScope:'access_as_user',tokenVersion:'2.0',clockToleranceSeconds:30,
    metadataUrl:publicMetadataUrl,jwksUrl:'https://login.microsoftonline.com/'+tenant+'/discovery/v2.0/keys',allowedClientIds:[frontend.VITE_ENTRA_CLIENT_ID]});
}
export function inspectIdentityConfiguration(frontend,rawServer){
  const result={spaTenantMatches:frontend.VITE_ENTRA_TENANT_ID?.toLowerCase()===tenant,spaClientConfigured:isGuid(frontend.VITE_ENTRA_CLIENT_ID),
    apiOriginPresent:typeof frontend.VITE_PAI_API_BASE_URL==='string'&&frontend.VITE_PAI_API_BASE_URL.length>0,
    apiScopeMatches:frontend.VITE_PAI_API_SCOPE==='api://'+audience+'/access_as_user',serverConfigurationPresent:!!rawServer,serverConfigurationMatches:false};
  if(rawServer)try{const config=validateConfiguration(JSON.parse(rawServer));result.serverConfigurationMatches=config.tenantId===tenant&&config.audience===audience
    &&config.requiredScope==='access_as_user'&&config.clockToleranceSeconds===30&&result.spaClientConfigured&&config.allowedClientIds.includes(frontend.VITE_ENTRA_CLIENT_ID.toLowerCase());}catch{/* Print flags only. */}
  return result;
}
export async function checkPublicMetadata(fetcher=fetch){
  try{
    const response=await fetcher(publicMetadataUrl,{method:'GET',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(10000)});
    if(!response.ok)return {status:'FAILED',httpStatus:response.status};
    const metadata=await response.json(),issuerMatches=metadata?.issuer==='https://login.microsoftonline.com/'+tenant+'/v2.0',
      jwksMatches=metadata?.jwks_uri==='https://login.microsoftonline.com/'+tenant+'/discovery/v2.0/keys';
    return {status:issuerMatches&&jwksMatches?'OK':'FAILED',httpStatus:response.status,issuerMatches,jwksMatches};
  }catch{return {status:'UNAVAILABLE',category:'PUBLIC_METADATA_NOT_CONFIRMED'};}
}
export async function checkAnonymousLocalHost(fetcher=fetch){
  const get=(path,headers={})=>fetcher('http://127.0.0.1:7071'+path,{method:'GET',headers,credentials:'omit',redirect:'error',signal:AbortSignal.timeout(5000)});
  try{
    const health=await get('/api/poc/health');await health.arrayBuffer();
    if(health.status!==200)return {status:'FAILED',healthStatus:health.status};
    const absent=await get('/api/poc/fichas');await absent.arrayBuffer();
    const invalid=await get('/api/poc/fichas',{Authorization:'Bearer invalid'});await invalid.arrayBuffer();
    return {status:absent.status===401&&invalid.status===401?'OK':'FAILED',healthStatus:health.status,noBearerStatus:absent.status,invalidBearerStatus:invalid.status};
  }catch{return {status:'UNAVAILABLE',category:'LOCAL_HOST_NOT_REACHABLE',interactiveLoginAttempted:false};}
}
export async function checkMigrationManifest(){
  const folder=new URL('../migrations/0002_report_progress/',import.meta.url),manifest=JSON.parse(await readFile(new URL('sha256.json',folder),'utf8'));
  const result={};for(const name of ['up.sql','verify.sql','down.sql','0001_initial/up.sql']){
    const target=name.startsWith('0001_')?new URL('../'+name,folder):new URL(name,folder);
    result[name]=createHash('sha256').update(await readFile(target)).digest('hex')===manifest[name];
  }return result;
}
async function main(){
  const options=process.argv.slice(2);if(options.some(value=>!['--public-metadata','--local-host','--session-configuration'].includes(value))
    ||options.includes('--session-configuration')&&options.length!==1)throw new Error('INVALID_OPTIONS');
  const root=fileURLToPath(new URL('../../',import.meta.url));
  const frontend=loadEnv('development',root,'VITE_');
  if(options.includes('--session-configuration')){console.log(JSON.stringify(prepareServerIdentityConfiguration(frontend)));return;}
  const configuration=inspectIdentityConfiguration(frontend,process.env.PAI_API_IDENTITY_CONFIG);
  const manifest=await checkMigrationManifest();
  const publicMetadata=options.includes('--public-metadata')?await checkPublicMetadata():{status:'NOT_RUN'};
  const localHost=options.includes('--local-host')?await checkAnonymousLocalHost():{status:'NOT_RUN'};
  console.log(JSON.stringify({stage:'INSTITUTIONAL_READINESS',configuration,manifest,publicMetadata,localHost,
    configurationReady:Object.values(configuration).every(Boolean),credentialsRequested:false,tokensAcquired:false,sqlConnections:0,functionalWrites:0}));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{await main();}catch{console.log(JSON.stringify({stage:'INSTITUTIONAL_READINESS',status:'FAILED',category:'READINESS_CHECK_FAILED',functionalWrites:0}));process.exitCode=1;}
}
