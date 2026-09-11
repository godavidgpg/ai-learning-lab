import {handlePaperApi} from './paper-api';
export default {
 async fetch(request:Request,env:{ASSETS:{fetch:(request:Request)=>Promise<Response>};GEMINI_API_KEY?:string}){
  const url=new URL(request.url);
  if(url.pathname.startsWith('/api/paper-lab/'))return handlePaperApi(request,env);
  return env.ASSETS.fetch(request);
 }
};
