import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';
// Creates an explicitly isolated harness, never a route in the institutional application.
const source=path.resolve(fileURLToPath(new URL('../../../',import.meta.url))),target=path.resolve(process.argv[2]??'');
if(!process.argv[2]||target.toLowerCase()===source.toLowerCase()||target.toLowerCase().startsWith(source.toLowerCase()+path.sep))throw Error('SEPARATE_ISOLATED_COPY_REQUIRED');
const marker=JSON.parse(await fs.readFile(path.join(target,'.pai-uiux-isolated.json'),'utf8'));
if(marker.purpose!=='pai-uiux-isolated'||marker.realServices!==false)throw Error('ISOLATION_MARKER_REQUIRED');
for(const file of ['.env.local','.env.development.local','api/local.settings.json']){try{await fs.access(path.join(target,file));throw Error('PRIVATE_CONFIGURATION_IN_ISOLATED_COPY');}catch(error){if(error.code!=='ENOENT')throw error;}}
for(const [template,destination]of [['app.tsx.txt','visual.tsx'],['index.html.txt','visual.html'],['config.mjs.txt','visual.config.mjs']])await fs.copyFile(new URL('templates/'+template,import.meta.url),path.join(target,destination));
console.log(JSON.stringify({status:'OK',stage:'ISOLATED_VISUAL_HARNESS_PREPARED',realServices:false}));
