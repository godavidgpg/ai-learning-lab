import {sites} from '@openai/sites-vite-plugin';
import tailwindcss from '@tailwindcss/postcss';
import react from '@vitejs/plugin-react';
import {defineConfig,loadEnv,type Plugin} from 'vite';
import {fileURLToPath,URL} from 'node:url';
import {handlePaperApi} from './server/paper-api';
function paperApi(env:Record<string,string>):Plugin{return {name:'paper-lab-api',configureServer(server){server.middlewares.use(async(req,res,next)=>{
 if(!req.url?.startsWith('/api/paper-lab/'))return next();
 try{let body='';for await(const chunk of req){body+=chunk.toString();if(body.length>100000){res.statusCode=413;res.end('Request too large');return;}}
 const request=new Request(`http://${req.headers.host}${req.url}`,{method:req.method,headers:new Headers(Object.entries(req.headers).filter(([,v])=>typeof v==='string') as [string,string][]),...(req.method==='POST'?{body}:{} )});
 const result=await handlePaperApi(request,env);res.statusCode=result.status;result.headers.forEach((v,k)=>res.setHeader(k,v));res.end(await result.text());
 }catch{res.statusCode=500;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({error:'논문 요청을 처리하지 못했습니다.'}));}
 });}};}
export default defineConfig(({mode})=>({resolve:{alias:{'@':fileURLToPath(new URL('.',import.meta.url))}},css:{postcss:{plugins:[tailwindcss()]}},plugins:[react(),sites(),paperApi({...loadEnv(mode,process.cwd(),''),...Object.fromEntries(Object.entries(process.env).filter((e):e is [string,string]=>typeof e[1]==='string'))})]}));
