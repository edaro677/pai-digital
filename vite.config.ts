import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import {institutionalReadProxy} from './scripts/institutional-proxy.mjs';
if(process.env.PAI_DEV_B9_DRAFT_PROXY!==undefined&&process.env.PAI_DEV_B9_DRAFT_PROXY!=='1')throw new Error('Configuración B9 no válida.');
const institutional= institutionalReadProxy(process.env.PAI_DEV_API_PROXY,record=>console.log(JSON.stringify(record)),process.env.PAI_DEV_B9_DRAFT_PROXY==='1');
const demoLoopback:Plugin={name:'pai-demo-loopback',apply:'serve',configureServer(server){
  server.middlewares.use((request,response,next)=>{
    if(!request.url?.startsWith('/demo-api/'))return next();
    if(!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(request.socket.remoteAddress??'')
      || !/^(?:127\.0\.0\.1|localhost):\d+$/.test(request.headers.host??'')){
      response.writeHead(403,{'Content-Type':'application/json','Cache-Control':'no-store'});
      response.end(JSON.stringify({error:{code:'DEMO_LOCAL_ONLY'}}));return;
    }
    next();
  });
}};
export default defineConfig({ build:{rollupOptions:{output:{manualChunks(id){if(id.includes('/node_modules/@azure/'))return 'identity';if(/[/]node_modules[/](?:react|react-dom|scheduler)[/]/.test(id))return 'react-vendor';}}}}, plugins: [react(),demoLoopback,...(institutional?[institutional.plugin]:[])], server: {
  watch: {ignored:['**/api/.test-tmp/**','**/api/.local-build/**']},
  proxy: {'/demo-api': {target:'http://127.0.0.1:7072',changeOrigin:true},...(institutional?.proxy??{})},
} });
