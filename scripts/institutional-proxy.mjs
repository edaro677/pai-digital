/** Opt-in development proxy. Never changes Functions CORS or institutional authentication. */
export function institutionalReadProxy(raw,onRead=()=>{},draftTrial=false){
  if(raw===undefined)return null;
  if(raw!=='http://127.0.0.1:7071')throw new Error('Configuración de proxy institucional local no válida.');
  let boundReportId;
  const guard=(request,response,next)=>{
    if(!request.url?.startsWith('/api/poc'))return next();
    const local=['127.0.0.1','::1','::ffff:127.0.0.1'].includes(request.socket.remoteAddress??'')
      &&/^(?:127\.0\.0\.1|localhost):\d+$/.test(request.headers.host??'');
    const bodyLength=request.headers['content-length'];
    const write=draftTrial&&/^http:\/\/(?:localhost|127\.0\.0\.1):5173$/.test(request.headers.origin??'')
      &&/^(?:localhost|127\.0\.0\.1):5173$/.test(request.headers.host??'')
      &&((request.method==='POST'&&request.url==='/api/poc/actividades/b8-20261028-r01-activity/reportes')
        ||(request.method==='PATCH'&&boundReportId&&request.url==='/api/poc/reportes/'+boundReportId))
      &&/^[0-9]+$/.test(bodyLength??'')&&Number(bodyLength)>0&&Number(bodyLength)<=16384
      &&/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(request.headers['content-type']??'');
    if(!local||(!write&&(request.method!=='GET'||!['0',undefined].includes(bodyLength)))||request.headers['x-pai-demo']!==undefined||request.headers['transfer-encoding']!==undefined){
      response.writeHead(403,{'Content-Type':'application/json','Cache-Control':'no-store'});
      response.end(JSON.stringify({error:{code:'INSTITUTIONAL_PROXY_REJECTED'}}));return;
    }
    next();
  };
  const observe=(response,request)=>{
    if(draftTrial&&response.headers?.['x-pai-b9-trial']==='B9_LOCAL_DRAFT_R01'&&[200,201].includes(response.statusCode)){
      const id=response.headers['x-pai-b9-report'];
      if(request.method==='GET'&&request.url==='/api/poc/fichas'&&!id)boundReportId=undefined;
      if(typeof id==='string'&&/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(id)&&(!boundReportId||boundReportId===id))boundReportId=id;
    }
    if(request.method!=='GET'){
      if(draftTrial&&['POST','PATCH'].includes(request.method))try{onRead({probe:'B9_DRAFT_HTTP',operation:request.method==='POST'?'report.create':'report.update',status:response.statusCode});}catch{}
      return;
    }
    const path=(request.url??'').split('?')[0];
    const routes=[[/^\/api\/poc\/health$/,'health'],[/^\/api\/poc\/fichas$/,'fichas.list'],
      [/^\/api\/poc\/fichas\/[^/]+\/actividades$/,'activities.list'],[/^\/api\/poc\/fichas\/[^/]+\/reportes$/,'reports.list'],
      [/^\/api\/poc\/fichas\/[^/]+$/,'ficha.read'],[/^\/api\/poc\/reportes\/[^/]+\/evidencias$/,'evidence.list'],[/^\/api\/poc\/reportes\/[^/]+$/,'report.read']];
    const operation=routes.find(([pattern])=>pattern.test(path))?.[1];
    if(!operation||!Number.isInteger(response.statusCode)||response.statusCode<100||response.statusCode>599)return;
    // Read observer never inspects bodies/principals/tokens; B9 only negotiates fixed technical response headers above.
    try{onRead({probe:'INSTITUTIONAL_READ_HTTP',operation,status:response.statusCode});}catch{/* Observation must not affect the request. */}
  };
  return {plugin:{name:'pai-institutional-read-loopback',apply:'serve',configureServer(server){server.middlewares.use(guard);}},
    proxy:{'/api/poc':{target:raw,changeOrigin:true,configure(proxy){proxy.on('proxyRes',observe);}}},guard};
}
