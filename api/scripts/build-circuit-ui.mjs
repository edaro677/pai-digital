// Builds only the isolated UI; never replaces the active institutional application.
import os from 'node:os';import path from 'node:path';import fs from 'node:fs';import {fileURLToPath} from 'node:url';import {build} from 'vite';import react from '@vitejs/plugin-react';
const root=fileURLToPath(new URL('../../',import.meta.url)),folder=path.join(os.tmpdir(),'pai-circuit-ui-build-v1');fs.mkdirSync(path.join(folder,'empty-env'),{recursive:true});
await build({configFile:false,root:path.join(root,'api/simulation/circuit/ui'),envDir:path.join(folder,'empty-env'),plugins:[react()],build:{outDir:path.join(folder,'assets'),emptyOutDir:false}});
console.log(JSON.stringify({status:'OK',simulationOnly:true,activeArtifactsReplaced:false}));
