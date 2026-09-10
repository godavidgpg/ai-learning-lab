import {useEffect,useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,ChevronDown,Download,ExternalLink,Search} from 'lucide-react';
import modules from '@/lib/physical-course.json';
import {entryIds,explorationNodes} from '@/lib/explorations';
import LiveUpdates from './live-updates';
import {readFeedCache,type UpdateItem} from '@/lib/live-updates';
import './learning-library.css';

const sources:Record<string,{title:string;url:string;note:string}>={
 cs50p:{title:'Harvard CS50P',url:'https://cs50.harvard.edu/python/',note:'프로그래밍 무경험자부터 시작하는 공개 강의'},
 python:{title:'Python 공식 튜토리얼',url:'https://docs.python.org/3/tutorial/',note:'문법·라이브러리 확인용. 프로그래밍 경험을 가정하는 자료이므로 입문 설명을 먼저 봅니다.'},
 numpy:{title:'NumPy 기초 안내',url:'https://numpy.org/doc/stable/user/absolute_beginners.html',note:'배열·차원·연산의 공식 설명'},
 scientific:{title:'Scientific Python Lectures',url:'https://lectures.scientific-python.org/',note:'과학 계산·분석·시각화 참고'},
 torch:{title:'PyTorch 기본 익히기',url:'https://tutorials.pytorch.kr/beginner/basics/intro.html',note:'한국어 튜토리얼. 실행 환경과 버전은 별도 확인'},
 cs229:{title:'Stanford CS229',url:'https://cs229.stanford.edu/',note:'머신러닝 이론. 일부 학기 자료는 로그인 필요'},
 mit:{title:'MIT Underactuated Robotics',url:'https://underactuated.csail.mit.edu/',note:'동역학·제어·보행과 연구 프로젝트 참고'},
 robotics:{title:'Stanford CS223A',url:'https://cs.stanford.edu/groups/manips/teaching/cs223a/',note:'기구학·동역학·제어 강의'},
 mujoco:{title:'MuJoCo 공식 문서',url:'https://mujoco.readthedocs.io/en/stable/overview.html',note:'물리 시뮬레이터. 현재 브라우저 실습에 설치된 것은 아닙니다.'},
 gym:{title:'Gymnasium 기본 사용법',url:'https://gymnasium.farama.org/introduction/basic_usage/',note:'관측·행동·종료 인터페이스'},
 spinning:{title:'Spinning Up in Deep RL',url:'https://spinningup.openai.com/en/latest/',note:'강화학습 수식·알고리즘 참고. 오래된 설치 안내를 그대로 적용하지 않습니다.'},
 sb3:{title:'Stable-Baselines3 · PPO',url:'https://stable-baselines3.readthedocs.io/en/stable/modules/ppo.html',note:'알고리즘 구현·실험 설정 참고'},
 lerobot:{title:'LeRobot',url:'https://huggingface.co/docs/lerobot/index',note:'데이터·모방학습·정책 구현 참고. 보행 전체 과정의 대체 자료는 아닙니다.'}
};
const categories=['Python','수학·물리','AI·강화학습','로봇·보행','연구·재현'];
const readModule=()=>new URLSearchParams(location.hash.slice(1)).get('module')??'python-1';
export function CourseLibrary({onPractice}:{onPractice:(id:string)=>void}){
 const [selected,setSelected]=useState(readModule),[query,setQuery]=useState('');
 useEffect(()=>{const sync=()=>{setSelected(readModule());setQuery('')};window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync)},[]);
 const current=modules.find(m=>m.id===selected)??modules[0];
 const [category,setCategory]=useState(current.category);
 useEffect(()=>{setCategory(current.category)},[current.id]);
 const choose=(id:string)=>{setSelected(id);setQuery('');location.hash=`course=physical&module=${id}`};
 const matches=query.trim()?modules.flatMap(m=>m.lessons.filter(l=>`${m.title} ${l.title} ${l.topics.join(' ')}`.toLowerCase().includes(query.trim().toLowerCase())).map(l=>({m,l}))):[];
 return <section className="learn-library">
  <header className="learn-header"><div><span className="learn-kicker">필요할 때 찾아오는 강의 지도</span><h1>막힌 부분부터, 깊이 있게.</h1><p>문제에서 내려와 기초를 익히고, 원래 실험에 다시 적용하세요.</p></div><a className="learn-download" href="/course-outline.md" download><Download size={17}/>전체 강의안</a></header>
  <div className="learn-scope"><b>강의 설계 · 33개 단원 / 132개 강의</b><span>아래는 상세 목차·과제·검증 기준입니다. 전체 강의 본문과 시뮬레이터가 모두 구현된 상태는 아닙니다. 연결된 코드 실습은 바로 실행할 수 있습니다.</span></div>
  <label className="learn-search"><Search size={19}/><span className="sr-only">강의 검색</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="배우고 싶은 개념 검색 · 변수, PPO, 접촉, 논문…"/>{query&&<button onClick={()=>setQuery('')}>지우기</button>}</label>
  <div className="learn-categories" aria-label="강의 분야">{categories.map(c=><button key={c} aria-pressed={category===c&&!query} onClick={()=>{setCategory(c);choose(modules.find(m=>m.category===c)!.id)}}>{c}<span>{modules.filter(m=>m.category===c).length}</span></button>)}</div>
  {query?<div className="learn-search-results"><h2>검색 결과 {matches.length}개</h2>{matches.length?matches.map(({m,l})=><button key={l.id} onClick={()=>choose(m.id)}><small>{m.category} · {m.title}</small><strong>{l.title}</strong><span>{l.topics.join(' · ')}</span><ArrowRight size={18}/></button>):<p>일치하는 강의가 없습니다. 다른 용어나 분야를 선택해 보세요.</p>}</div>:<div className="learn-columns">
   <nav className="learn-chapters" aria-label={`${category} 단원`}>{modules.filter(m=>m.category===category).map((m,i)=><button key={m.id} aria-current={m.id===current.id?'page':undefined} onClick={()=>choose(m.id)}><span>{String(i+1).padStart(2,'0')}</span><div><b>{m.title}</b><small>{m.lessons.length}개 강의</small></div><ArrowRight size={15}/></button>)}</nav>
   <article className="learn-module" key={current.id}><span className="learn-kicker">{current.phase}</span><h2>{current.title}</h2><p className="learn-bridge">{current.bridge}</p><div className="learn-meta"><div><b>먼저 알아둘 것</b><p>{current.prereq}</p></div><div><b>이 단원에서 만들 것</b><p>{current.artifact}</p></div></div>
    <div className="learn-lessons">{current.lessons.map((l,i)=><details key={l.id} open={i===0}><summary><span>{String(i+1).padStart(2,'0')}</span><h3>{l.title}</h3><small>강의 구성</small><ChevronDown size={18}/></summary><div className="learn-lesson-body"><h4>세부 목차</h4><ol>{l.topics.map(t=><li key={t}>{t}</li>)}</ol><div className="learn-assignment"><h4>직접 작성할 과제</h4><p>{l.task}</p><h4>이해를 확인할 기준</h4><p>{l.check}</p><h4>고쳐 볼 오류</h4><p>{l.failure}</p></div>{'practice' in l&&l.practice&&<button className="learn-primary" onClick={()=>onPractice(l.practice!)}>연결된 코드 실습<ArrowRight size={16}/></button>}</div></details>)}</div>
    <section className="learn-gate"><span className="learn-kicker">독립 구현으로 확인하기</span><h3>이 단원을 배웠다면</h3><p>{current.gate}</p><small>읽기·실행만으로 학습 완료나 연구 역량을 판정하지 않습니다.</small></section>
    <details className="learn-method"><summary>한 강의를 공부하는 순서<ChevronDown size={17}/></summary><p>동작 관찰 → 낯선 개념 확인 → 수식·코드 연결 → 부분 구현 → 오류 수정 → 예제 없는 독립 과제 → 출발한 실험에 적용. 어려운 강의는 여러 학습 시간으로 나눠 진행합니다.</p></details>
    <div className="learn-sources"><h3>함께 볼 원 자료</h3>{current.refs.map(id=>sources[id]&&<a key={id} href={sources[id].url} target="_blank" rel="noreferrer"><BookOpen size={17}/><span><b>{sources[id].title}</b><small>{sources[id].note}</small></span><ExternalLink size={15}/></a>)}</div>
   </article>
  </div>}
 </section>
}

const readTrail=()=>{const raw=new URLSearchParams(location.hash.slice(1)).get('trail')??'';const ids=raw.split(',').filter(id=>explorationNodes.some(n=>n.id===id));return ids.slice(0,20)};
export function TopicExplorer({onPractice,onModule}:{onPractice:(id:string)=>void;onModule:(id:string)=>void}){
 const [trail,setTrail]=useState(readTrail);
 const [origin,setOrigin]=useState<UpdateItem|undefined>(()=>{const id=new URLSearchParams(location.hash.slice(1)).get('update');return readFeedCache(localStorage).items.find(i=>i.id===id)});
 useEffect(()=>{const sync=()=>{setTrail(readTrail());const update=new URLSearchParams(location.hash.slice(1)).get('update');setOrigin(readFeedCache(localStorage).items.find(i=>i.id===update))};window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync)},[]);
 const go=(next:string[],item=origin)=>{window.scrollTo({top:0,behavior:'auto'});setTrail(next);if(!next.length)setOrigin(undefined);location.hash=next.length?`explore=topics&trail=${next.join(',')}${item?`&update=${encodeURIComponent(item.id)}`:''}`:'explore=topics'};
 const node=explorationNodes.find(n=>n.id===trail.at(-1));
 if(!node)return <section className="learn-explorer"><header className="learn-header"><div><span className="learn-kicker">문제에서 출발하는 AI 학습</span><h1>먼저, 궁금한 문제를 고르세요.</h1><p>실험을 해보고, 모르는 부분만 Python 첫걸음까지 내려갈 수 있습니다.</p></div></header><LiveUpdates onStudy={item=>{setOrigin(item);go([item.topic],item)}} onModule={onModule}/><h2 className="explore-section-title">설명과 실습이 연결된 탐구 주제</h2><div className="explore-entry-grid">{entryIds.map((id,i)=>{const n=explorationNodes.find(x=>x.id===id)!;return <button key={id} className={`explore-entry entry-${i}`} onClick={()=>go([id])}><span>{n.kind}</span><div className="entry-diagram" aria-hidden="true">{i===0?<><i/><i/><i/></>:<>{n.flow.map((_,j)=><i key={j}/>)}<ArrowRight size={23}/></>}</div><h2>{n.title}</h2><p>{n.question}</p><b>여기서 시작하기<ArrowRight size={19}/></b></button>})}</div><div className="explore-principle"><span>이해가 막히면</span><p>개념 → 계산 원리 → 코드 → 기초 문법으로 내려갑니다. 배운 뒤에는 같은 경로로 돌아와 원래 문제를 설명하고 수정해 봅니다.</p></div><small className="explore-date">탐구 주제 해설 확인 2026.09.10 · 위의 새 자료 목록은 자동 갱신되며, 개별 논문의 해설 작성·재현은 별도입니다.</small></section>;
 return <section className="learn-explorer">{origin&&<div className="explore-origin"><span>출발한 새 자료 · 관련 개념 자동 연결</span><a href={origin.url} target="_blank" rel="noreferrer">{origin.title}<ExternalLink size={15}/></a><p>지금 보는 내용은 이 자료를 읽는 데 참고할 기초 개념입니다. 원문별 해설이나 재현 결과는 아직 작성되지 않았습니다.</p><button onClick={()=>go([])}>새 자료 목록으로 돌아가기</button></div>}<nav className="explore-breadcrumb" aria-label="내려온 학습 경로"><button onClick={()=>go([])}>주제 선택</button>{trail.map((id,i)=><span key={`${id}-${i}`}><ArrowRight size={12}/><button aria-current={i===trail.length-1?'page':undefined} onClick={()=>go(trail.slice(0,i+1))}>{explorationNodes.find(n=>n.id===id)!.title}</button></span>)}</nav>
  <div className="explore-context"><span>지금 이 개념을 보는 이유</span><p>{trail.length>1?explorationNodes.find(n=>n.id===trail.at(-2))?.children.find(c=>c.id===node.id)?.reason:'먼저 문제의 전체 모습을 보고, 필요한 부분으로 내려가세요.'}</p>{trail.length>1&&<button onClick={()=>go(trail.slice(0,-1))}><ArrowLeft size={16}/>한 단계 위로</button>}</div>
  <header className="learn-header"><div><span className="learn-kicker">{node.kind}</span><h1>{node.title}</h1><p>{node.question}</p></div></header>
  <div className="explore-node-grid"><article className="explore-explanation"><p>{node.explanation}</p><ol className="explore-flow">{node.flow.map((f,i)=><li key={f}><span>{i+1}</span>{f}</li>)}</ol>{node.code&&<><pre><code>{node.code}</code></pre><p className="explore-output"><b>이 코드의 예상 결과</b>{node.observation}</p></>}{node.scope&&<p className="explore-scope">{node.scope}</p>}{node.practice&&<button className="learn-primary" onClick={()=>onPractice(node.practice!)}>코드 실행하고 직접 바꾸기<ArrowRight size={17}/></button>}{node.source&&<a className="explore-source" href={node.source.url} target="_blank" rel="noreferrer">{node.source.label}<ExternalLink size={15}/></a>}</article>
   <aside className="explore-branches"><span className="learn-kicker">막힌 부분만 골라 내려가기</span><h2>{node.children.length?'어디가 잘 이해되지 않나요?':'여기가 Python의 첫걸음입니다.'}</h2>{node.children.map(c=><button key={c.id} onClick={()=>go([...trail,c.id])}><b>{c.question}</b><span>{c.reason}</span><ArrowRight size={18}/></button>)}{node.module&&<button className="explore-full-course" onClick={()=>onModule(node.module!)}><BookOpen size={17}/><b>이 개념의 상세 강의 구성</b><span>선수 지식·목차·독립 과제 확인</span></button>}</aside>
  </div>
  <section className="learn-gate"><span className="learn-kicker">배운 내용을 원래 문제에 적용하기</span><h2>돌아가서 해볼 것</h2><p>{node.transfer}</p>{trail.length>1&&<button className="learn-primary" onClick={()=>go(trail.slice(0,-1))}><ArrowLeft size={17}/>한 단계 위로 돌아가기</button>}</section>
 </section>
}
