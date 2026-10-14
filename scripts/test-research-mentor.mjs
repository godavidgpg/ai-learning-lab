import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import ts from 'typescript';
const source=await fs.readFile('lib/research-mentor.ts','utf8');
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const m=await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`);
const courses=JSON.parse(await fs.readFile('lib/physical-course.json','utf8'));
const lessonSource=await fs.readFile('lib/code-lessons.ts','utf8');
const lessonJs=ts.transpileModule(lessonSource,{compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText;
const {codeLessons:lessons}=await import(`data:text/javascript;base64,${Buffer.from(lessonJs).toString('base64')}`);
for(const p of m.researchProjects){
 const stages=m.mentorStages(p);assert.equal(stages.length,7);assert.equal(new Set(stages.map(s=>s.id)).size,7);
 for(const f of p.foundations){assert.ok(courses.some(c=>c.id===f.module),f.module);assert.ok(lessons.some(l=>l.id===f.lesson),f.lesson)}
 for(const s of stages){assert.ok(s.assignment.length>=2);assert.ok(s.fields.length>=2);assert.ok(s.checks.length>=2);assert.ok(s.readings.length);for(const r of s.readings){assert.equal(new URL(r.url).protocol,'https:');assert.ok(r.read&&r.question)}}
 const nb=JSON.parse(await fs.readFile(`public/notebooks/${p.notebook}.ipynb`,'utf8'));assert.equal(nb.nbformat,4);assert.ok(nb.cells.filter(c=>c.cell_type==='code').length>=4);assert.ok(nb.cells.filter(c=>c.cell_type==='code').every(c=>c.outputs.length===0));
}
const p=m.researchProjects[0],stage=m.mentorStages(p)[0];let state=m.emptyMentor();
assert.equal(m.reviewStage(stage).ready,false);
state=m.updateMentor(state,p.id,stage,{fields:Object.fromEntries(stage.fields.map(f=>[f.id,'実行記録 <script>text</script>']))});
assert.equal(m.reviewStage(stage,state.projects[p.id][stage.id]).ready,false);
state=m.updateMentor(state,p.id,stage,{checks:stage.checks.map(()=>true)});assert.equal(m.reviewStage(stage,state.projects[p.id][stage.id]).ready,true);
state=m.updateMentor(state,p.id,stage,{complete:true});
const before=JSON.stringify(state.projects[p.id]);const second=m.researchProjects[1];state=m.updateMentor(state,second.id,m.mentorStages(second)[0],{fields:{user:'second project'}});assert.equal(JSON.stringify(state.projects[p.id]),before);
state=m.updateMentor(state,p.id,stage,{fields:{...state.projects[p.id][stage.id].fields,user:'changed'}});assert.equal(state.projects[p.id][stage.id].complete,false);
assert.deepEqual(m.parseMentor(JSON.stringify(state)),state);
assert.throws(()=>m.parseMentor('{broken'));assert.throws(()=>m.parseMentor('{"version":2,"projects":{}}'));
const secondCheckFirst=stage.checks.map((_,i)=>i===1);state=m.updateMentor(state,p.id,stage,{checks:secondCheckFirst});assert.deepEqual(m.parseMentor(JSON.stringify(state)),state);
assert.ok(m.mentorReport(p,state).includes('changed'));assert.ok(!m.mentorReport(p,state).includes('second project'));
assert.equal(m.reviewStage(stage,{fields:{user:'  ',observation:'note'},checks:[true,true],complete:false}).ready,false);
console.log('PASS 3 projects / 21 stages, resource and foundation links, notebook structure, draft round-trip, project isolation, edit invalidation, empty completion, corrupt data rejection and export');
