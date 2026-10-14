import raw from './study-plan.json';

export const STUDY_KEY='ai-semester-notes-v1';
export const terms=[
 {id:'2025-fall',name:'2025 Fall',title:'모델의 결과에서 원리로',tag:'기초 모델',intro:'이미지를 찾고, 문장을 만들고, 예측하는 모델. 먼저 결과를 관찰한 뒤 그 안의 계산을 읽습니다.',project:'내 이미지로 검색·인식 실험',courses:['CS229','CS231n','CS224n']},
 {id:'2026-spring',name:'2026 Spring',title:'믿고 쓸 수 있는 AI 도구',tag:'LLM과 에이전트',intro:'답변 하나를 넘어, 근거 검색과 도구 실행을 연결합니다. 고정된 문제로 품질을 평가하며 개선합니다.',project:'로봇 문서를 읽는 RAG 도우미',courses:['CS224n','CS188']},
 {id:'2026-summer',name:'2026 Summer',title:'학습 코드를 직접 이해하기',tag:'딥러닝 원리',intro:'이미 사용해 본 모델을 다시 열어봅니다. 손실부터 역전파, 일반화까지 작은 실험으로 확인합니다.',project:'직접 구현한 학습 루프와 제어 기준',courses:['MIT 6.7960','CS236','CS285']},
 {id:'2026-fall',name:'2026 Fall',title:'환경 속에서 움직이는 AI',tag:'Physical AI',intro:'관측하고, 행동하고, 다시 관측하는 시스템. 노트북의 작은 시뮬레이션에서 이동·균형 연구를 시작합니다.',project:'잡음과 지연에 견디는 균형 제어',courses:['CS285','Underactuated','CS330']}
];
export function prerequisiteIds(text:string){const expanded=text.replace(/B(\d{2})~B(\d{2})/g,(_,a,b)=>Array.from({length:Number(b)-Number(a)+1},(_,i)=>`B${String(Number(a)+i).padStart(2,'0')}`).join(','));return [...new Set(expanded.match(/B\d{2}/g)??[])];}
const mappings:Record<string,string>={B01:'python-start',B02:'functions',B03:'records',B04:'lists',B05:'gradient-check',B06:'mlp-training',B07:'ablation',B08:'retry-code',B09:'data',B10:'conditions',B11:'balance-loop',B12:'predict'};
export const basics=raw['기초 보충'].map(r=>({id:r[0],title:r[1],read:r[2],task:r[3],check:r[4],url:r[5],lesson:mappings[r[0]]}));
export const courseGuide=raw['강의 활용법'].map(r=>({title:r[0],when:r[1],read:r[2],task:r[3],note:r[4],url:r[5]}));
export const guidance=raw['교수 지도'].map(r=>({title:r[0],question:r[1],task:r[2],check:r[3]}));
const sourceMap=Object.fromEntries(raw['자료 목록'].map(r=>[r[0],{title:r[2],url:r[3],codeUrl:r[4]}]));
const practice:Record<string,string>={s50:'train',s51:'attention-code',s52:'neuron',s53:'search',s54:'verify',s55:'predict',s56:'predict',s57:'causal-mask',s58:'verify',s38:'causal-mask',s39:'verify',s40:'data',s41:'neuron',s42:'verify',s43:'retry-code',s44:'attention-code',s45:'search',s46:'retry-code',s24:'gradient-check',s25:'neuron',s26:'causal-mask',s27:'mlp-training',s28:'attention-code',s29:'neuron',s30:'train',s31:'data',s32:'train',s33:'ablation',s5:'records',s6:'train',s7:'balance-loop',s8:'conditions',s9:'balance-loop',s10:'records',s11:'predict',s12:'predict',s13:'verify',s14:'functions',s15:'predict',s16:'balance-loop',s17:'ablation',s18:'balance-loop',s19:'lists'};
export const units=terms.flatMap(t=>(raw[t.name as keyof typeof raw] as string[][]).map((r,i)=>{const n=r[5].match(/資料|자료 목록 S(\d+)/)?.[1];const id=n?`s${n}`:`${t.id}-extra`;return {id,term:t.id,index:i+1,title:r[0].replace(/^\d+\. /,''),prerequisite:r[1],basics:prerequisiteIds(r[1]),read:r[2],task:r[3],check:r[4],source:n?sourceMap[`S${n}`]:undefined,lesson:practice[id]??(t.id==='2026-spring'?'retry-code':'balance-loop'),optional:r[0].includes('선택'),supplement:!n||r[0].includes('P1 ')||r[0].includes('P2 ')||r[0].includes('P3 ')||r[0].includes('P4 ')}}));
export type Unit=typeof units[number];
export type Note={reading:string;experiment:string;reflection:string;checked:boolean;done:boolean};
export type Notes={version:1;units:Record<string,Note>};
export const blankNote=():Note=>({reading:'',experiment:'',reflection:'',checked:false,done:false});
export const emptyNotes=():Notes=>({version:1,units:{}});
export const canComplete=(n:Note)=>[n.reading,n.experiment,n.reflection].every(t=>t.trim().length>0)&&n.checked;
export function parseNotes(raw:string|null):Notes{if(raw===null)return emptyNotes();const x=JSON.parse(raw);if(x?.version!==1||!x.units||Array.isArray(x.units)||typeof x.units!=='object')throw Error('기록 형식을 읽을 수 없습니다.');const result=emptyNotes();for(const [id,n] of Object.entries(x.units)){if(!units.some(u=>u.id===id))continue;const v=n as Note;if(!v||['reading','experiment','reflection'].some(k=>typeof v[k as keyof Note]!=='string')||typeof v.checked!=='boolean'||typeof v.done!=='boolean')throw Error('학습 기록이 손상되었습니다.');result.units[id]={...v,done:v.done&&canComplete(v)};}return result;}
export function editNote(notes:Notes,id:string,patch:Partial<Note>):Notes{const n={...(notes.units[id]??blankNote()),...patch,done:false};if(patch.done)n.done=canComplete(n);return {...notes,units:{...notes.units,[id]:n}};}
export function studyRoute(hash:string){const p=new URLSearchParams(hash.replace(/^#/,''));const term=terms.find(t=>t.id===p.get('study'))??terms[0];const unit=units.find(u=>u.term===term.id&&u.id===p.get('unit'))??units.find(u=>u.term===term.id)!;return {term,unit,basic:basics.find(b=>b.id===p.get('basic'))};}
export function exportNotes(notes:Notes){return ['# 학기별 연구 노트',...units.filter(u=>notes.units[u.id]).map(u=>{const n=notes.units[u.id];return `\n## ${terms.find(t=>t.id===u.term)!.name} · ${u.title}\n자기 점검: ${n.done?'완료':'진행 중'}\n\n### 읽고 이해한 내용\n${n.reading}\n\n### 실행 결과\n${n.experiment}\n\n### 해석과 다음 질문\n${n.reflection}`;})].join('\n');}
