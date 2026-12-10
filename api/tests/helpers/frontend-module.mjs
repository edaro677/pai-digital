import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const cache=new Map();
/** Compile a local frontend module and its relative imports for Node tests, without Vite or networking. */
export async function frontendModule(url){
  const key=String(url);if(cache.has(key))return cache.get(key);
  const work=(async()=>{
    let code=ts.transpileModule(await readFile(url,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,jsx:ts.JsxEmit.ReactJSX}}).outputText;
    const names=[...code.matchAll(/from\s*['"]([^'"]+)['"]/g)].map(match=>match[1]);
    for(const name of new Set(names)){
      let resolved;
      if(name.startsWith('.')){
        let target=new URL(name+'.ts',url);try{await readFile(target);}catch{target=new URL(name+'.tsx',url);}
        resolved=await frontendModule(target);
      }else resolved=import.meta.resolve(name);
      code=code.replaceAll("from '"+name+"'","from '"+resolved+"'").replaceAll('from "'+name+'"','from "'+resolved+'"');
    }
    return 'data:text/javascript;base64,'+Buffer.from(code).toString('base64');
  })();cache.set(key,work);return work;
}
