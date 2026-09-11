export type SectionRole='abstract'|'conclusion'|'theory'|'results'|'limitations'|'other';
export type SectionAudit={title:string;role:SectionRole;readCharacters:number;totalCharacters:number;truncated:boolean};
export function cleanPaperHtml(html:string){
 return html.replace(/<(script|style|nav)\b[^>]*>[\s\S]*?<\/\1>/gi,' ').replace(/<[^>]*>/g,' ').replace(/&#(x[0-9a-f]+|\d+);/gi,(_,v)=>{const n=v[0].toLowerCase()==='x'?parseInt(v.slice(1),16):Number(v);return n>0&&n<=0x10ffff?String.fromCodePoint(n):' ';}).replace(/&(?:nbsp|amp|lt|gt|quot|apos|#39);/g,v=>({'&nbsp;':' ','&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'",'&#39;':"'"}[v]??v)).replace(/\s+/g,' ').trim();
}
function roleOf(title:string):SectionRole|null{
 if(/abstract/i.test(title))return 'abstract';
 if(/conclu|closing remarks|summary and (?:future|discussion)/i.test(title))return 'conclusion';
 if(/limitation|failure (?:case|mode|analysis)|broader impact|future work|ethical/i.test(title))return 'limitations';
 if(/experiment|evaluation|result|ablation|benchmark/i.test(title))return 'results';
 if(/method|approach|framework|theor|formulat|preliminar|algorithm|architecture|training|objective|optimization|proposed|model design/i.test(title))return 'theory';
 if(/introduction|related work|background|reference|bibliograph|acknowledg/i.test(title))return 'other';
 return null;
}
export function selectPaperSections(html:string,abstract:string){
 const article=html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1]??'';
 if(!article)return null;
 const full=cleanPaperHtml(article);if(full.length<abstract.length+1000)return null;
 const headings=[...article.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)];
 const sections:{title:string;role:SectionRole;text:string}[]=[{title:'Abstract · 논문 메타데이터',role:'abstract',text:abstract}];
 const stack:{level:number;role:SectionRole}[]=[];
 if(headings[0]?.index){const before=cleanPaperHtml(article.slice(0,headings[0].index));if(before)sections.push({title:'본문 앞부분',role:'other',text:before});}
 headings.forEach((h,index)=>{
  const title=cleanPaperHtml(h[2]),level=Number(h[1]);while(stack.length&&stack.at(-1)!.level>=level)stack.pop();
  const role=roleOf(title)??stack.at(-1)?.role??'other';stack.push({level,role});
  const text=cleanPaperHtml(article.slice(h.index!+h[0].length,headings[index+1]?.index??article.length));
  if(text&&role!=='abstract'&&!/references|bibliography|acknowledg/i.test(title))sections.push({title,role,text});
 });
 const missing=(['conclusion','theory'] as const).filter(role=>!sections.some(s=>s.role===role));
 if(full.length+abstract.length+40<=60000)return {text:`Abstract: ${abstract}\n\nHTML 본문: ${full}`,coverage:'full-text' as const,sections:sections.map(s=>({title:s.title,role:s.role,readCharacters:s.text.length,totalCharacters:s.text.length,truncated:false})),missingSections:missing};
 if(!headings.length)sections.push({title:'구조를 식별하지 못한 본문',role:'other',text:full});
 const quotas:Record<SectionRole,number>={abstract:4000,conclusion:8000,theory:30000,results:8000,limitations:4000,other:4000};
 const roles=Object.keys(quotas) as SectionRole[];
 const label=(s:{title:string;role:SectionRole})=>`[${s.title.slice(0,100)} · ${s.role} · 섹션 발췌]\n`;
 const cost=(s:{title:string;role:SectionRole;text:string})=>s.text.length+label(s).length+2;
 let spare=0;
 for(const role of roles){const total=sections.filter(s=>s.role===role).reduce((n,s)=>n+cost(s),0);if(total<quotas[role]){spare+=quotas[role]-total;quotas[role]=total;}}
 for(const role of ['theory','conclusion','results','limitations','abstract','other'] as SectionRole[]){const total=sections.filter(s=>s.role===role).reduce((n,s)=>n+cost(s),0),extra=Math.min(spare,Math.max(0,total-quotas[role]));quotas[role]+=extra;spare-=extra;}
 const audit:SectionAudit[]=[],chunks:string[]=[];
 for(const role of roles){const group=sections.filter(s=>s.role===role);let budget=quotas[role];const allocations=group.map(()=>0);let active=group.map((_,i)=>i);
  while(budget>0&&active.length){const share=Math.max(1,Math.floor(budget/active.length));for(const i of active){const take=Math.min(share,cost(group[i])-allocations[i],budget);allocations[i]+=take;budget-=take;}active=active.filter(i=>allocations[i]<cost(group[i]));}
  group.forEach((s,i)=>{
  const header=label(s);const take=Math.min(s.text.length,Math.max(0,allocations[i]-header.length-2));
  const truncated=take<s.text.length;
  audit.push({title:s.title,role,readCharacters:take,totalCharacters:s.text.length,truncated});
  if(take)chunks.push(header+s.text.slice(0,take));
 });}
 return {text:chunks.join('\n\n'),coverage:'excerpt' as const,sections:audit,missingSections:missing};
}
