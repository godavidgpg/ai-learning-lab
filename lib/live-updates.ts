export type UpdateItem={id:string;kind:'paper'|'release';title:string;publishedAt:string;sourceId:string;source:string;url:string;excerpt:string;category:string;topic:string;module:string;matched:string[]};
export type SourceState={lastSuccess:number;retryAt:number;error:string};
export type FeedState={version:1;checkedAt:number;items:UpdateItem[];sources:Record<string,SourceState>};
export const FEED_KEY='physical-ai-live-feed-v1';
export const REFRESH_MS=6*60*60*1000;
export const feedSources=[
 {id:'hf',label:'Hugging Face · 새 논문',url:'https://huggingface.co/api/daily_papers?limit=50&sort=publishedAt',kind:'paper' as const},
 {id:'mujoco',label:'MuJoCo · 공식 릴리스',url:'https://api.github.com/repos/google-deepmind/mujoco/releases?per_page=3',kind:'release' as const},
 {id:'lerobot',label:'LeRobot · 공식 릴리스',url:'https://api.github.com/repos/huggingface/lerobot/releases?per_page=3',kind:'release' as const},
 {id:'codex',label:'Codex · 공식 릴리스',url:'https://api.github.com/repos/openai/codex/releases?per_page=3',kind:'release' as const}
];
export const emptyFeed=():FeedState=>({version:1,checkedAt:0,items:[],sources:{}});
const str=(v:unknown,max=500)=>typeof v==='string'?v.slice(0,max):'';
const record=(v:unknown):Record<string,unknown>=>v!==null&&typeof v==='object'&&!Array.isArray(v)?v as Record<string,unknown>:{};
const safeUrl=(value:unknown)=>{try{const u=new URL(str(value,1800));return u.protocol==='https:'&&['huggingface.co','github.com','arxiv.org'].includes(u.hostname)?u.href:''}catch{return ''}};
const excerpt=(v:unknown)=>str(v,10000).replace(/<[^>]*>/g,' ').replace(/[#*`\[\]]/g,'').trim().split(/\s+/).slice(0,20).join(' ');
export function classifyUpdate(text:string,sourceId=''){
 const lower=text.toLowerCase();
 const rules=[
  {terms:['sim-to-real','sim2real','world model','dynamics model'],category:'Physical AI',topic:'simdist',module:'ai-6'},
  {terms:['locomotion','humanoid','legged','quadruped','biped','balancing'],category:'Physical AI',topic:'balance',module:'robot-4'},
  {terms:['robot','reinforcement learning','control policy','embodied'],category:'Physical AI',topic:'feedback',module:'ai-5'},
  {terms:['harness','agentic','tool use','coding agent','multi-agent'],category:'에이전트',topic:'loop',module:'research-3'},
  {terms:['attention','transformer','language model','diffusion','neural'],category:'AI 기반',topic:'',module:'ai-2'}
 ];
 if(sourceId==='mujoco')return {category:'Physical AI',topic:'dynamics',module:'robot-2',matched:['MuJoCo 공식 릴리스']};
 if(sourceId==='lerobot')return {category:'Physical AI',topic:'feedback',module:'ai-5',matched:['LeRobot 공식 릴리스']};
 if(sourceId==='codex')return {category:'에이전트',topic:'harness',module:'research-3',matched:['Codex 공식 릴리스']};
 for(const rule of rules){const matched=rule.terms.filter(t=>lower.includes(t));if(matched.length)return {category:rule.category,topic:rule.topic,module:rule.module,matched};}
 return {category:'분류 전',topic:'',module:'ai-1',matched:[] as string[]};
}
export function normalizeUpdates(raw:unknown,sourceId:string):UpdateItem[]{
 const source=feedSources.find(s=>s.id===sourceId);if(!source||!Array.isArray(raw))throw new Error('응답 형식을 확인할 수 없습니다.');
 const items:UpdateItem[]=[];
 for(const item of raw.slice(0,100)){
  const row=record(item),paper=record(row.paper);let id='',title='',date='',url='',text='';
  if(source.kind==='paper'){
   id=str(paper.id,100);if(!/^\d{4}\.\d{4,5}(v\d+)?$/.test(id))continue;
   title=str(paper.title||row.title,400);date=str(paper.publishedAt,50);url=`https://huggingface.co/papers/${id}`;text=str(paper.summary||row.summary,12000);
  }else{
   if(row.draft||row.prerelease)continue;id=str(String(row.id??''),100);title=`${sourceId==='mujoco'?'MuJoCo':sourceId==='lerobot'?'LeRobot':'Codex'} · ${str(row.name||row.tag_name,350)}`;date=str(row.published_at,50);url=safeUrl(row.html_url);text=str(row.body,12000);
  }
  if(!id||!title||!url||!Number.isFinite(Date.parse(date)))continue;
  items.push({id:`${sourceId}:${id}`,kind:source.kind,title,publishedAt:date,sourceId,source:source.label,url,excerpt:excerpt(text),...classifyUpdate(`${title} ${text}`,sourceId)});
 }
 return [...new Map(items.map(i=>[i.id,i])).values()];
}
export function readFeedCache(storage:Pick<Storage,'getItem'>):FeedState{
 try{const d=JSON.parse(storage.getItem(FEED_KEY)??'null');if(d?.version!==1||!Array.isArray(d.items)||!Number.isFinite(d.checkedAt))return emptyFeed();
 const items=d.items.filter((x:UpdateItem)=>x&&feedSources.some(s=>s.id===x.sourceId)&&typeof x.id==='string'&&typeof x.title==='string'&&typeof x.excerpt==='string'&&typeof x.category==='string'&&typeof x.module==='string'&&typeof x.topic==='string'&&Array.isArray(x.matched)&&x.matched.every((m:unknown)=>typeof m==='string')&&safeUrl(x.url)&&Number.isFinite(Date.parse(x.publishedAt))).slice(0,200);
 const sources:Record<string,SourceState>={};for(const s of feedSources){const r=d.sources?.[s.id];if(r&&Number.isFinite(r.lastSuccess)&&Number.isFinite(r.retryAt)&&typeof r.error==='string')sources[s.id]=r;}
 return {version:1,checkedAt:d.checkedAt,items,sources};
 }catch{return emptyFeed()}
}
export async function refreshFeed(previous:FeedState,fetcher:typeof fetch=fetch,signal?:AbortSignal,now=Date.now()):Promise<FeedState>{
 let items=[...previous.items];const sources={...previous.sources};
 for(const source of feedSources){
  if(signal?.aborted)throw new DOMException('Aborted','AbortError');
  if((sources[source.id]?.retryAt??0)>now)continue;
  const controller=new AbortController();const abort=()=>controller.abort();signal?.addEventListener('abort',abort,{once:true});const timeout=setTimeout(abort,15000);
  try{
   const r=await fetcher(source.url,{signal:controller.signal,credentials:'omit'});
   if(!r.ok){if(r.status===403||r.status===429){const retry=r.headers.get('retry-after');const seconds=Number(retry);const retryTime=retry?(Number.isFinite(seconds)?now+seconds*1000:Date.parse(retry)):0;const reset=Number(r.headers.get('x-ratelimit-reset')??0)*1000;sources[source.id]={lastSuccess:sources[source.id]?.lastSuccess??0,retryAt:Math.max(now+30*60*1000,Number.isFinite(retryTime)?retryTime:0,reset),error:`요청 제한 (${r.status}) · 잠시 후 다시 확인합니다.`};continue;}throw new Error(`응답 오류 (${r.status})`);}
   const fresh=normalizeUpdates(await r.json(),source.id);items=[...items.filter(i=>i.sourceId!==source.id),...fresh];sources[source.id]={lastSuccess:now,retryAt:0,error:''};
  }catch(error){if(signal?.aborted)throw error;sources[source.id]={lastSuccess:sources[source.id]?.lastSuccess??0,retryAt:now+5*60*1000,error:controller.signal.aborted?'응답 대기 시간 초과 · 기존 자료를 유지합니다.':'연결 실패 · 기존 자료를 유지합니다.'};}
  finally{clearTimeout(timeout);signal?.removeEventListener('abort',abort);}
 }
 return {version:1,checkedAt:now,items:[...new Map(items.map(i=>[i.id,i])).values()].sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt)).slice(0,200),sources};
}
