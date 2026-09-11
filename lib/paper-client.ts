import {getPaperKey} from './paper-session';
import {validatePaperLab,type PaperSource,type PaperLab} from './paper-lab';
let tail:Promise<unknown>=Promise.resolve();
// Manual and automatic generation share one queue to avoid parallel quota spikes.
export function requestPaperLab(id:string,signal?:AbortSignal,onStart?:()=>void){
 const task=tail.catch(()=>{}).then(async()=>{
  if(signal?.aborted)throw new DOMException('Aborted','AbortError');
  onStart?.();
  const response=await fetch('/api/paper-lab/generate',{method:'POST',headers:{'Content-Type':'application/json',...(getPaperKey()?{'x-paper-api-key':getPaperKey()}:{})},body:JSON.stringify({id}),signal});
  const result=await response.json() as {source:PaperSource;lab:PaperLab;generatedAt:string;model:string;error?:string};if(!response.ok)throw Error(result.error??'생성 요청 실패');validatePaperLab(result.lab,result.source);return result;
 });tail=task;return task;
}
