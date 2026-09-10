import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import ts from 'typescript';
const read=path=>fs.readFile(new URL(path,import.meta.url),'utf8');
const importTs=async path=>{const source=await read(path);const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText;return import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`)};
const modules=JSON.parse(await read('../lib/physical-course.json'));
const {codeLessons}=await importTs('../lib/code-lessons.ts');
const {explorationNodes:nodes,entryIds}=await importTs('../lib/explorations.ts');
const unique=items=>assert.equal(new Set(items).size,items.length);
unique(modules.map(m=>m.id));unique(modules.flatMap(m=>m.lessons.map(l=>l.id)));unique(nodes.map(n=>n.id));
assert.equal(modules.length,33);assert.equal(modules.flatMap(m=>m.lessons).length,132);
for(const m of modules){for(const key of ['prereq','artifact','gate','bridge'])assert.ok(m[key]?.length>5);for(const l of m.lessons){assert.ok(l.topics.length>=4);for(const k of ['task','check','failure'])assert.ok(l[k]?.length>5);if(l.practice)assert.ok(codeLessons.some(c=>c.id===l.practice));}}
for(const node of nodes){assert.ok(node.transfer);if(node.module)assert.ok(modules.some(m=>m.id===node.module));if(node.practice)assert.ok(codeLessons.some(c=>c.id===node.practice));for(const c of node.children)assert.ok(nodes.some(n=>n.id===c.id));}
function reachesBasics(id,ancestors=[]){assert.ok(!ancestors.includes(id),'Concept graph must not cycle');const n=nodes.find(n=>n.id===id);if(!n.children.length)return id==='print-basic';return n.children.every(c=>reachesBasics(c.id,[...ancestors,id]));}
for(const id of entryIds)assert.ok(reachesBasics(id));
const md=await read('../public/course-outline.md');for(const m of modules)for(const l of m.lessons)assert.ok(md.includes(l.title));
console.log('PASS unique lecture IDs, complete assignment fields, all practice/module links, acyclic drill-down paths to Python basics and exported outline');
