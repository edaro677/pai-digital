// Explicit laboratory server. Never registered in Azure Functions or institutional composition.
import {createServer} from 'node:http';
import {pathToFileURL} from 'node:url';
import Module from 'node:module';

export async function createDemoServer() {
  if (process.env.NODE_ENV==='production'||['WEBSITE_HOSTNAME','WEBSITE_INSTANCE_ID','CONTAINER_APP_NAME','KUBERNETES_SERVICE_HOST'].some(key=>process.env[key])) throw new Error('DEMO_LOCAL_ONLY');
  const [{HttpRequest},{createApplicationHandlers},{FichaAuthorizationService},{MemoryUnitOfWork},{reportTools},identity,{fixtures},{health},{planningStates}]=await Promise.all([
    import('@azure/functions'),import('../.local-build/composition/queries.js'),
    import('../.local-build/application/authorization/service.js'),import('../.local-build/infrastructure/memory/unitOfWork.js'),
    import('../.local-build/infrastructure/reportTools.js'),import('../tests/fixtures/identity.mjs'),import('../tests/fixtures/memory.mjs'),import('../.local-build/http/health.js'),import('../.local-build/domain/planning.js'),
  ]);
  const f=fixtures(),h=identity.harness();
  h.advance(Date.parse('2027-03-15T13:00:00.000Z')-identity.epoch);
  f.seed.fichas.forEach(row=>{row.cycleLabel='Ciclo sintético 2026';});
  f.seed.activities[0].description='Realizar jornadas de acompañamiento académico · ejemplo sintético';
  f.seed.activities[1].description='Consolidar el seguimiento del plan de mejora · ejemplo sintético';
  f.seed.activityGoals=[{activityId:f.seed.activities[0].id,goalId:'demo-goal-link-alpha'}];
  const memory=new MemoryUnitOfWork(f.seed),auditIds=[];
  const tools={...reportTools,id:kind=>{const id=reportTools.id(kind);if(kind==='audit-event')auditIds.push(id);return id;}};
  // Approved laboratory validity double; no file verifier or submission policy installed.
  const authorization=new FichaAuthorizationService(identity.configuration.tenantId,h.clock,{
    isApplicable:(assignment,at)=>Date.parse(assignment.validFrom)<=Date.parse(at)
      &&(assignment.validUntil===null||Date.parse(at)<Date.parse(assignment.validUntil)),
  });
  const handlers=createApplicationHandlers(h.validator,memory,authorization,h.clock,tools);
  const {PlanningService}=await import('../.local-build/application/planning/service.js');
  const {PortfolioService}=await import('../.local-build/application/planning/portfolio.js');
  const {createPlanningHandler}=await import('../.local-build/http/planning.js');
  const planningServices=Object.fromEntries(['gestor','planeacion','lider','sistemas'].map(duty=>[duty,new PlanningService(memory,authorization,{resolve:async()=>({userId:f.seed.users[0].id,duties:[duty]})},h.clock,tools,true)]));
  // Laboratory only: concrete MemoryUnitOfWork above; never wired into Functions or institutional composition.
  const portfolioLab=new PortfolioService(memory,authorization,{resolve:async()=>({userId:f.seed.users[0].id,duties:['planeacion']})},h.clock,tools);
  const token=await identity.signedToken({oid:f.seed.users[0].directoryObjectId,
    nbf:Date.parse(h.clock.now())/1000-60,exp:Date.parse(h.clock.now())/1000+86400});
  const json=(response,status,body)=>{response.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-PAI-Demo':'synthetic-memory'});response.end(JSON.stringify(body));};
  const routes=[
    ['GET',/^\/api\/poc\/actividades\/([^/]+)\/metas$/,'metas',['activityId']],
    ['GET',/^\/api\/poc\/reportes\/([^/]+)\/historial$/,'historial',['reportId']],
    ['GET',/^\/api\/poc\/fichas$/,'fichas',[]],
    ['GET',/^\/api\/poc\/fichas\/([^/]+)$/,'ficha',['fichaId']],
    ['GET',/^\/api\/poc\/fichas\/([^/]+)\/actividades$/,'actividades',['fichaId']],
    ['GET',/^\/api\/poc\/fichas\/([^/]+)\/reportes$/,'reportes',['fichaId']],
    ['POST',/^\/api\/poc\/actividades\/([^/]+)\/reportes$/,'createReport',['activityId']],
    ['GET',/^\/api\/poc\/reportes\/([^/]+)$/,'getReport',['reportId']],
    ['PATCH',/^\/api\/poc\/reportes\/([^/]+)$/,'updateReport',['reportId']],
    ['GET',/^\/api\/poc\/reportes\/([^/]+)\/evidencias$/,'listEvidence',['reportId']],
    ['POST',/^\/api\/poc\/reportes\/([^/]+)\/evidencias$/,'associateEvidence',['reportId']],
    ['GET',/^\/api\/poc\/reportes\/([^/]+)\/envio$/,'getSubmission',['reportId']],
    ['POST',/^\/api\/poc\/reportes\/([^/]+)\/enviar$/,'submitReport',['reportId']],
  ];
  const server=createServer(async(request,response)=>{
    try {
      if(!['127.0.0.1','::ffff:127.0.0.1','::1'].includes(request.socket.remoteAddress))return json(response,403,{error:{code:'DEMO_LOCAL_ONLY'}});
      if(!/^127\.0\.0\.1:\d+$/.test(request.headers.host??''))return json(response,403,{error:{code:'DEMO_HOST_REJECTED'}});
      if(request.headers.origin&&!['http://127.0.0.1:5186','http://localhost:5186','http://127.0.0.1:5173','http://localhost:5173'].includes(request.headers.origin))return json(response,403,{error:{code:'DEMO_ORIGIN_REJECTED'}});
      if(request.headers['x-pai-demo']!=='memory')return json(response,403,{error:{code:'DEMO_EXPLICIT_REQUIRED'}});
      if(request.headers.authorization)return json(response,403,{error:{code:'DEMO_CREDENTIAL_NOT_ACCEPTED'}});
      const url=new URL(request.url,'http://127.0.0.1');
      if(!url.pathname.startsWith('/demo-api/'))return json(response,404,{error:{code:'NOT_FOUND'}});
      const path=url.pathname.slice('/demo-api'.length);
      const portfolio=/^\/portfolio-lab\/(configuration|compliance)\/([A-Za-z0-9._-]+)$/.exec(path);
      if(portfolio){
        try{
          const actor=await h.validator.validateAuthorization('Bearer '+token),id=portfolio[2];let data;
          if(request.method==='GET'){if(request.headers['content-length'])return json(response,400,{error:{code:'INVALID_REQUEST'}});data=portfolio[1]==='configuration'?await portfolioLab.get(actor,id,Number(url.searchParams.get('year'))):await portfolioLab.summary(actor,id,url.searchParams.get('period')??'');}
          else if(request.method==='POST'&&portfolio[1]==='configuration'&&!url.search){
            const chunks=[];let size=0;for await(const chunk of request){size+=chunk.length;if(size>16384)return json(response,413,{error:{code:'PAYLOAD_TOO_LARGE'}});chunks.push(chunk);}
            const {readJson}=await import('../.local-build/http/reportes.js');const body=await readJson(new HttpRequest({method:'POST',url:'http://127.0.0.1:7072'+path,headers:{'content-type':request.headers['content-type']??''},body:{bytes:Buffer.concat(chunks)}}));
            if(Object.keys(body).some(k=>!['input','expectedVersion','justification'].includes(k)))return json(response,400,{error:{code:'INVALID_REQUEST'}});
            data=await portfolioLab.save(actor,id,{...body,key:String(request.headers['idempotency-key']??'')});
          }else return json(response,400,{error:{code:'INVALID_REQUEST'}});
          return json(response,200,{data,synthetic:true,sql:false});
        }catch(error){return json(response,error?.code==='ACCESS_DENIED'?404:error?.code==='INVALID_VALUE'?400:409,{error:{code:'LAB_PORTFOLIO_REJECTED',message:'No se confirmó la operación de laboratorio.'}});}
      }
      const planning=/^\/planning\/(gestor|planeacion|lider|sistemas)\/(catalog|review|seed-review|action|import-preview|summary|activity|assignments|roles)\/([A-Za-z0-9._-]+)$/.exec(path);
      if(planning){
        const service=planningServices[planning[1]],kind=planning[2],id=planning[3];
        const parts=[];let size=0;for await(const chunk of request){size+=chunk.length;if(size>16384)return json(response,413,{error:{code:'PAYLOAD_TOO_LARGE'}});parts.push(chunk);}
        const handler=createPlanningHandler(h.validator,service,{allowWrites:true,allowSyntheticReview:true});
        const result=await handler(new HttpRequest({method:request.method,url:'http://127.0.0.1:7072'+path+url.search,params:{kind,id},headers:{authorization:'Bearer '+token,'content-type':request.headers['content-type']??'','idempotency-key':String(request.headers['idempotency-key']??'')},...(size?{body:{bytes:Buffer.concat(parts)}}:{})}));
        return json(response,result.status??200,{...result.jsonBody,synthetic:true,simulatedDate:h.clock.now()});
      }
      if(request.method==='GET'&&path==='/session'){
        const actor=await h.validator.validateAuthorization('Bearer '+token);
        const permissions=await memory.runAtomic(async context=>{const result=[];for(const ficha of f.seed.fichas){const read=await authorization.decide(context,actor,ficha.id,'poc:read');if(read.allowed){const edit=await authorization.decide(context,actor,ficha.id,'poc:edit-report');result.push({fichaId:ficha.id,canRead:true,canEditReport:edit.allowed});}}return result;});
        return json(response,200,{data:{mode:'synthetic-memory',actor:'Responsable ALFA · identidad de laboratorio',period:'2026-Q4',permissions,
        institutionalAuthentication:false,sql:false,fileVerification:false,submissionEnabled:false,planningStates,
        goals:[{activityId:f.seed.activities[0].id,label:'Meta ilustrativa: realizar 4 jornadas',institutional:false},{activityId:f.seed.activities[1].id,label:'Meta ilustrativa: consolidar 1 informe',institutional:false}]}});
      }
      if(request.method==='GET'&&path==='/audit'){
        const data=await memory.runAtomic(async context=>{
          const events=[];for(const id of auditIds){const event=await context.audit.findById(id);if(event)events.push({id:event.id,action:event.change.action,reportId:event.change.after.id,occurredAt:event.occurredAt});}return events;
        });return json(response,200,{data});
      }
      if(request.method==='GET'&&path==='/api/poc/health'){const result=health();return json(response,result.status,result.jsonBody);}
      for(const [method,pattern,name,keys] of routes){
        const match=pattern.exec(path);if(method!==request.method||!match)continue;
        const chunks=[];let size=0;for await(const chunk of request){size+=chunk.byteLength;if(size>16384){json(response,413,{error:{code:'PAYLOAD_TOO_LARGE'}});return;}chunks.push(chunk);}
        const headers={Authorization:'Bearer '+token};
        for(const key of ['content-type','idempotency-key','content-encoding'])if(request.headers[key])headers[key]=request.headers[key];
        const result=await handlers[name](new HttpRequest({method,url:'http://127.0.0.1:7072'+path+url.search,
          params:Object.fromEntries(keys.map((key,index)=>[key,decodeURIComponent(match[index+1])])),headers,...(size?{body:{bytes:Buffer.concat(chunks)}}:{})}));
        return json(response,result.status??200,result.jsonBody);
      }
      json(response,404,{error:{code:'NOT_FOUND'}});
    }catch{if(!response.headersSent)json(response,500,{error:{code:'DEMO_REQUEST_FAILED',message:'No fue posible completar la operación de demostración.'}});else response.end();}
  });
  server.requestTimeout=10000;server.headersTimeout=10000;
  return server;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const load=Module._load;
  Module._load=function(name,...args){if(/mssql|msnodesqlv8/i.test(String(name)))throw new Error('DEMO_SQL_FORBIDDEN');return load.call(this,name,...args);};
  try{
    if(process.argv.length!==2)throw new Error();
    const server=await createDemoServer();
    server.on('error',()=>{console.error(JSON.stringify({status:'FAILED',category:'DEMO_SERVER_UNAVAILABLE'}));process.exitCode=1;});
    server.listen(7072,'127.0.0.1',()=>console.log(JSON.stringify({status:'READY',mode:'synthetic-memory',address:'127.0.0.1:7072',institutionalAuthentication:false,sql:false})));
    for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{server.close();server.closeIdleConnections();});
  }catch{console.error(JSON.stringify({status:'FAILED',category:'DEMO_START_FAILED'}));process.exitCode=1;}
}
