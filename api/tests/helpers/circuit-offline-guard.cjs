const net=require('node:net'),tls=require('node:tls'),Module=require('node:module'),fs=require('node:fs'),cp=require('node:child_process');
const audit=process.env.PAI_OFFLINE_AUDIT;
function deny(kind){if(audit)fs.appendFileSync(audit,JSON.stringify({kind,pid:process.pid})+'\n');throw Error('ISOLATED_VALIDATION_BLOCKED_'+kind);}
const ownedPipes=new Set();const listen=net.Server.prototype.listen;net.Server.prototype.listen=function(...args){this.once('listening',()=>{const a=this.address();if(typeof a==='string'){ownedPipes.add(a);this.once('close',()=>ownedPipes.delete(a));}});return listen.apply(this,args);};
function destination(args){let a=args[0];if(Array.isArray(a))a=a[0];if(typeof a==='object'&&a!==null)return a;if(typeof a==='number'||/^\d+$/.test(a))return {port:Number(a),host:typeof args[1]==='string'?args[1]:'localhost'};return {path:a};}
function allow(o){if(o.path)return ownedPipes.has(o.path);const h=(o.host||o.hostname||'localhost').replace(/^\[|\]$/g,'');return ['localhost','127.0.0.1','::1'].includes(h)&&Number(o.port)>10000&&![5173,5174,5186,5187,7071,7072].includes(Number(o.port));}
const original=net.Socket.prototype.connect;net.Socket.prototype.connect=function(...args){if(!allow(destination(args)))return deny('SOCKET');return original.apply(this,args);};
tls.connect=function(){return deny('TLS');};
const oldFetch=globalThis.fetch;globalThis.fetch=function(resource,...args){const u=new URL(typeof resource==='string'||resource instanceof URL?resource:resource.url);if(u.protocol!=='http:'||!allow({host:u.hostname,port:u.port||80}))return Promise.reject(new Error('ISOLATED_VALIDATION_BLOCKED_FETCH'));return oldFetch.call(this,resource,...args);};
const load=Module._load;Module._load=function(name,...args){if(/^(?:mssql|msnodesqlv8)(?:\/|$)/.test(name))return deny('NATIVE_SQL_DRIVER');return load.call(this,name,...args);};
for(const method of ['spawn','spawnSync','execFile','execFileSync']){const original=cp[method];cp[method]=function(file,args,...rest){if(/(?:^|[\\/])node(?:\.exe)?$/i.test(String(file))&&Array.isArray(args)&&!args.includes(__filename))args=['--require',__filename,...args];return original.call(this,file,args,...rest);};}
Module.syncBuiltinESMExports();
