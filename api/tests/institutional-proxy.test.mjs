import test from 'node:test';
import assert from 'node:assert/strict';
import {institutionalReadProxy} from '../../scripts/institutional-proxy.mjs';
test('institutional dev proxy is off by default, fixed to approved loopback target and rejects unknown configuration',()=>{
  assert.equal(institutionalReadProxy(undefined),null);
  for(const raw of ['', 'http://example.invalid','http://127.0.0.1:7072','https://127.0.0.1:7071'])assert.throws(()=>institutionalReadProxy(raw));
  assert.equal(institutionalReadProxy('http://127.0.0.1:7071').proxy['/api/poc'].target,'http://127.0.0.1:7071');
});
test('institutional dev proxy allows GET from loopback only, never lab headers or writes',()=>{
  const {guard}=institutionalReadProxy('http://127.0.0.1:7071');
  function call(patch={}){let next=false,status=0;const response={writeHead(s){status=s;},end(){}};
    guard({url:'/api/poc/fichas',method:'GET',headers:{host:'127.0.0.1:5173'},socket:{remoteAddress:'127.0.0.1'},...patch},response,()=>{next=true;});return {next,status};}
  assert.equal(call().next,true);assert.equal(call({url:'/demo-api/session',method:'POST'}).next,true);
  for(const method of ['POST','PATCH','DELETE','OPTIONS'])assert.equal(call({method}).status,403);
  assert.equal(call({url:'/api/poc',method:'POST'}).status,403);
  assert.equal(call({socket:{remoteAddress:'192.0.2.1'}}).status,403);
  assert.equal(call({headers:{host:'evil.invalid:5173'}}).status,403);
  assert.equal(call({headers:{host:'127.0.0.1:5173','x-pai-demo':'memory'}}).status,403);
});
test('read observation emits only a fixed operation and HTTP status, never headers, query, IDs or body',()=>{
  const events=[];let listener;
  const proxy=institutionalReadProxy('http://127.0.0.1:7071',event=>events.push(event));
  proxy.proxy['/api/poc'].configure({on(name,callback){assert.equal(name,'proxyRes');listener=callback;}});
  const request={method:'GET',url:'/api/poc/fichas/private-id/reportes?period=private-period',get headers(){throw Error('HEADERS_MUST_NOT_BE_READ');}};
  listener({statusCode:401,get body(){throw Error('BODY_MUST_NOT_BE_READ');}},request);
  assert.deepEqual(events,[{probe:'INSTITUTIONAL_READ_HTTP',operation:'reports.list',status:401}]);
  assert.ok(!JSON.stringify(events).includes('private-'));
  listener({statusCode:200},{method:'GET',url:'/unrelated'});assert.equal(events.length,1);
});
