import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const project=await fs.realpath(fileURLToPath(new URL('../',import.meta.url)));
const dist=await fs.realpath(path.join(project,'dist'));
if(path.relative(project,dist)!=='dist')throw Error('Build output must be the project dist directory');
// Remove obsolete root assets from the former static build, preserving the new worker/client output.
for(const entry of await fs.readdir(dist,{withFileTypes:true})){
 if(['client','server','.openai'].includes(entry.name))continue;
 const target=path.resolve(dist,entry.name);
 if(path.dirname(target)!==dist||entry.isSymbolicLink())throw Error('Unexpected build output path');
 await fs.rm(target,{recursive:entry.isDirectory(),force:true});
}
await fs.mkdir(new URL('../dist/.openai/',import.meta.url),{recursive:true});
await fs.copyFile(new URL('../.openai/hosting.json',import.meta.url),new URL('../dist/.openai/hosting.json',import.meta.url));
