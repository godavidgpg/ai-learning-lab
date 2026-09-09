import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import ts from 'typescript';
import {loadPyodide} from 'pyodide';
const source=await readFile(new URL('../lib/code-lessons.ts',import.meta.url),'utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext}}).outputText;
const {codeLessons}=await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);
const py=await loadPyodide();
let output=[];
py.setStdout({batched:line=>output.push(line)});
function run(code){
 output=[];py.globals.set('__code',code);
 const charts=py.runPython(`
import json
def execute(source):
    charts=[]
    def plot(xs,ys,label="result"):
        charts.append({"points":list(zip(xs,ys)),"label":label})
    exec(compile(source,"lesson.py","exec"),{"plot":plot})
    return json.dumps(charts)
execute(__code)
`);
 return {output:output.join('\n'),charts:JSON.parse(charts)};
}
const baseline={};
for(const l of codeLessons){baseline[l.id]=run(l.code);assert.ok(baseline[l.id].output.length);console.log(`PASS ${l.id}: Python executed`);}
const lesson=id=>codeLessons.find(l=>l.id===id).code;
assert.match(run(lesson('predict').replace('weight = 1.0','weight = 2.0')).output,/입력 4 → 예측 8.0/);
const loss=baseline.train.charts[0].points;assert.ok(loss.at(-1)[1]<loss[0][1]);
const frozen=run(lesson('train').replace('learning_rate = 0.01','learning_rate = 0'));assert.equal(frozen.charts[0].points[0][1],frozen.charts[0].points.at(-1)[1]);
assert.notEqual(run(lesson('data').replace('k = 1','k = 3')).output,baseline.data.output);
const attention=baseline['attention-code'].charts[0].points;assert.ok(Math.abs(attention.reduce((s,p)=>s+p[1],0)-1)<1e-10);
assert.ok(attention[0][1]>attention[1][1]);const shifted=run(lesson('attention-code').replace('query = [1.0, 0.0]','query = [0.0, 1.0]')).charts[0].points;assert.ok(shifted[1][1]>shifted[0][1]);
assert.match(run(lesson('verify').replace('check_names = False','check_names = True')).output,/제출 중단/);
assert.match(run(lesson('retry-code').replace('max_attempts = 2','max_attempts = 3')).output,/3번째 호출: 자료 가져오기 완료/);
assert.match(run(lesson('search').replace('query = "배송 기간"','query = "환불 방법"')).output.split('\n')[0],/환불 방법/);
assert.throws(()=>run('weight ='),/SyntaxError/);
assert.match(run('print("오류 후 다시 실행")').output,/오류 후 다시 실행/);
console.log('PASS changed parameters, error recovery, normalized attention and convergence');
