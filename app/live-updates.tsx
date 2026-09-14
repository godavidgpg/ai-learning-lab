import {useEffect,useRef,useState} from 'react';
import {ArrowRight,ExternalLink,RefreshCw} from 'lucide-react';
import {FEED_KEY,REFRESH_MS,feedSources,readFeedCache,refreshFeed,type UpdateItem,type FeedState} from '@/lib/live-updates';
import PaperWorkshop from './paper-workshop';
import {getPaperKey} from '@/lib/paper-session';
import {validatePaperLab} from '@/lib/paper-lab';
import {requestPaperLab} from '@/lib/paper-client';
const date=(v:string|number)=>new Date(v).toLocaleString('ko-KR',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});
export default function LiveUpdates({onStudy,onModule}:{onStudy:(item:UpdateItem)=>void;onModule:(id:string)=>void}){
 const [paper,setPaper]=useState<UpdateItem|null>(()=>{const id=new URLSearchParams(location.hash.slice(1)).get('paper');return readFeedCache(localStorage).items.find(i=>i.kind==='paper'&&i.id===id)??null});
 const choosePaper=(item:UpdateItem|null)=>{setPaper(item);const p=new URLSearchParams(location.hash.slice(1));if(item)p.set('paper',item.id);else p.delete('paper');location.hash=p.toString();};
 useEffect(()=>{const sync=()=>{const id=new URLSearchParams(location.hash.slice(1)).get('paper');setPaper(readFeedCache(localStorage).items.find(i=>i.kind==='paper'&&i.id===id)??null)};window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync)},[]);
 const [keyRevision,setKeyRevision]=useState(0),[queueStatus,setQueueStatus]=useState(''),[autoLabs,setAutoLabs]=useState(true);
 useEffect(()=>{const update=()=>setKeyRevision(v=>v+1);window.addEventListener('paper-key-change',update);return()=>window.removeEventListener('paper-key-change',update)},[]);
 const [feed,setFeed]=useState(()=>readFeedCache(localStorage)),[busy,setBusy]=useState(false),[filter,setFilter]=useState('전체'),[expanded,setExpanded]=useState(false),[storageError,setStorageError]=useState(false),[now,setNow]=useState(Date.now); 
 const current=useRef<FeedState>(feed),running=useRef(false),aborter=useRef<AbortController|null>(null),mounted=useRef(false);
 const refresh=async(force=false)=>{if(running.current||(!force&&Date.now()-current.current.checkedAt<REFRESH_MS))return;if(force&&Date.now()-current.current.checkedAt<60000)return;running.current=true;setBusy(true);const controller=new AbortController();aborter.current=controller;try{const next=await refreshFeed(current.current,fetch,controller.signal);if(!mounted.current||controller.signal.aborted||aborter.current!==controller)return;current.current=next;setFeed(next);try{localStorage.setItem(FEED_KEY,JSON.stringify(next));setStorageError(false)}catch{setStorageError(true)}}catch{ /* cancellation preserves the existing cache */ }finally{if(aborter.current===controller){running.current=false;if(mounted.current)setBusy(false)}}};
 useEffect(()=>{mounted.current=true;void refresh();const visible=()=>{setNow(Date.now());if(document.visibilityState==='visible')void refresh()};document.addEventListener('visibilitychange',visible);const timer=setInterval(visible,60000);return()=>{mounted.current=false;aborter.current?.abort();running.current=false;document.removeEventListener('visibilitychange',visible);clearInterval(timer)}},[]);
 const items=feed.items.filter(i=>filter==='전체'||i.category===filter);const visible=expanded?items:items.slice(0,4);const errors=feedSources.filter(s=>feed.sources[s.id]?.error);const anySuccess=feedSources.some(s=>feed.sources[s.id]?.lastSuccess);
 useEffect(()=>{
  if(!autoLabs||!getPaperKey()||!feed.checkedAt)return;
  const c=new AbortController();
  const queue=feed.items.filter(i=>i.kind==='paper'&&i.category==='Physical AI'&&i.id!==paper?.id).filter(i=>{try{return !localStorage.getItem(`paper-lab-v1:${i.id.replace(/^hf:/,'')}`)&&Date.now()-Number(localStorage.getItem(`paper-attempt:${i.id}`)??0)>=REFRESH_MS}catch{return false}}).slice(0,3);
  if(!queue.length)return;
  void(async()=>{for(let index=0;index<queue.length;index++){
   if(c.signal.aborted)return;const item=queue[index],id=item.id.replace(/^hf:/,'');
   try{setQueueStatus(`새 논문 실습 생성 중 ${index+1}/${queue.length} · ${item.title}`);
    const result=await requestPaperLab(id,c.signal,()=>localStorage.setItem(`paper-attempt:${item.id}`,String(Date.now())));validatePaperLab(result.lab,result.source);localStorage.setItem(`paper-lab-v1:${id}`,JSON.stringify(result));
   }catch(e){if(!c.signal.aborted)setQueueStatus(`자동 생성을 멈췄습니다. ${e instanceof Error?e.message:'연결 상태를 확인하세요.'}`);return;}
  }if(!c.signal.aborted)setQueueStatus(`새 논문 ${queue.length}편의 해설·실습 초안을 저장했습니다. 논문 소개·실습 열기에서 열 수 있습니다.`);})();
  return()=>c.abort();
 },[feed.checkedAt,keyRevision,autoLabs]);
 if(paper)return <PaperWorkshop key={paper.id} item={paper} onBack={()=>choosePaper(null)} onModule={onModule}/>;
 return <section className="live-updates" aria-labelledby="live-updates-title"><header><div><span className="learn-kicker">자동으로 가져오는 논문·기술 소식</span><h2 id="live-updates-title">새 자료에서 시작하기</h2></div><button onClick={()=>void refresh(true)} disabled={busy||now-feed.checkedAt<60000}><RefreshCw size={15} className={busy?'live-spin':''}/>{busy?'확인 중':'지금 확인'}</button></header>
 <p className="live-explainer">앱을 열 때 확인하고, 열린 동안 6시간마다 갱신합니다. 제목·초록의 키워드로 관련 기초를 연결합니다. 자동으로 완성된 강의나 논문 검증 결과는 아닙니다.</p>
 <div className="live-auto-labs"><label><input type="checkbox" checked={autoLabs} onChange={e=>setAutoLabs(e.target.checked)}/>새 Physical AI 논문의 해설·실습 자동 생성</label><p>Gemini 키를 연결한 동안, 목록 갱신 때 미작성 논문을 최대 3편씩 순서대로 만듭니다. 이미 만든 자료는 재사용합니다. 실패하면 멈추며, 코드는 직접 실행해 검증합니다.</p>{queueStatus&&<p role="status">{queueStatus}</p>}</div>
 <div className="live-filters">{['전체','Physical AI','에이전트','AI 기반','분류 전'].map(c=><button key={c} aria-pressed={filter===c} onClick={()=>{setFilter(c);setExpanded(false)}}>{c}</button>)}</div>
 <div className="live-status" role="status">{busy?'공개 출처의 최신 목록을 확인하고 있습니다.':feed.checkedAt?`마지막 확인 시도 ${date(feed.checkedAt)}`:'아직 가져온 자료가 없습니다.'}{errors.length>0&&<span>{errors.length}개 출처 연결에 문제가 있어 마지막 자료를 유지합니다.</span>}{storageError&&<span>브라우저에 저장하지 못했습니다. 현재 화면에서는 볼 수 있습니다.</span>}</div>
 {!visible.length&&!busy&&<p className="live-empty">{anySuccess?'현재 가져온 목록에 이 분류의 자료가 없습니다. 전체 목록이나 아래 탐구 주제를 확인하세요.':'새 자료를 가져오지 못했습니다. 출처 상태를 확인하거나 아래 탐구 주제로 시작하세요.'}</p>}
 <div className="live-list">{visible.map(item=><article key={item.id}><div className="live-item-meta"><span>{item.kind==='paper'?'논문':'공식 릴리스'} · {item.category}</span><time dateTime={item.publishedAt}>{date(item.publishedAt)}</time></div><h3><a href={item.url} target="_blank" rel="noreferrer">{item.title}<ExternalLink size={13}/></a></h3>{item.excerpt&&<p className="live-excerpt" lang="en">{item.excerpt}…</p>}<div className="live-item-bottom"><small>{item.source} · {item.matched.length?`연결 근거: ${item.matched.join(', ')}`:'자동 연결 후보를 찾지 못했습니다.'}</small>{item.kind==='paper'&&<button onClick={()=>choosePaper(item)}>논문 소개·실습 열기<ArrowRight size={15}/></button>}{item.topic?<button onClick={()=>onStudy(item)}>관련 개념으로 내려가기<ArrowRight size={15}/></button>:<button onClick={()=>onModule(item.module)}>기초 강의 지도<ArrowRight size={15}/></button>}</div></article>)}</div>
 {items.length>4&&<button className="live-more" onClick={()=>setExpanded(v=>!v)}>{expanded?'최근 4개만 보기':`가져온 ${items.length}개 모두 보기`}</button>}
 <details className="live-source-status"><summary>수집 범위와 출처 상태</summary><p>논문은 Hugging Face Daily Papers에 올라온 최근 목록 일부입니다. 전체 학계 논문을 망라하지 않습니다. 기술 소식은 아래 프로젝트의 공식 안정 릴리스입니다. 앱을 닫은 동안 서버가 수집하거나 알림을 보내지는 않습니다. 원문 발행일과 확인 시각은 별도로 표시합니다.</p>{feedSources.map(s=><div key={s.id}><b>{s.label}</b><span>{feed.sources[s.id]?.lastSuccess?`마지막 성공 ${date(feed.sources[s.id].lastSuccess)}`:'아직 성공한 수집 없음'}</span>{feed.sources[s.id]?.error&&<small>{feed.sources[s.id].error}</small>}</div>)}</details>
 </section>
}
