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
assert.equal(codeLessons[0].id,'python-start');
assert.match(run(lesson('python-start')+'\nprint(7 * 8)').output,/56/);
assert.match(run(lesson('variables').replace('1500','2000').replace('count = 3','count = 4')).output,/8000/);
assert.match(run(lesson('loops').replace('x * 2','x * 3')).output,/\[3, 6, 9\]/);
assert.match(run(lesson('functions').replace('x * 2','x * 3 + 1')).output,/13\n31/);
assert.match(run(lesson('records').replace('"prediction": "스피커"','"prediction": "카메라"')).output,/정확도: 1.0/);
const checked=baseline['gradient-check'].charts[0].points[3][1];
assert.ok(checked < 1e-8);
const broken=run(lesson('gradient-check').replace('analytic = 2 *','analytic = 1 *')).charts[0].points[3][1];
assert.ok(broken > .1);
const masked=baseline['causal-mask'].charts[0].points;
const changedFuture=run(lesson('causal-mask').replace('100.0','1000.0')).charts[0].points;
assert.deepEqual(masked.slice(0,2),changedFuture.slice(0,2));
const leaked=run(lesson('causal-mask').replace('causal = True','causal = False')).charts[0].points;
assert.notEqual(masked[0][1],leaked[0][1]);
assert.deepEqual(run(lesson('ablation')),baseline.ablation);
assert.notDeepEqual(run(lesson('ablation').replace('steps = 10','steps = 50')).charts,baseline.ablation.charts);
console.log('PASS beginner edits, gradient bug detection, future-token isolation and reproducible experiments');
const mlpLoss = baseline['mlp-training'].charts[0].points;
assert.ok(mlpLoss.at(-1)[1] < .03);
assert.ok(mlpLoss.at(-1)[1] < mlpLoss[0][1]);
const narrowLoss = run(lesson('mlp-training').replace('hidden = 4','hidden = 1')).charts[0].points.at(-1)[1];
assert.ok(narrowLoss > mlpLoss.at(-1)[1] * 5);
console.log('PASS manually differentiated MLP learns XOR and detects limited capacity');
const balanced=baseline['balance-loop'].charts[0].points;
assert.ok(Math.abs(balanced.at(-1)[1])<.001);
assert.match(run(lesson('balance-loop').replace('gain = 20.0','gain = 5.0')).output,/균형 이탈/);
assert.equal(balanced[0][0],0);
assert.ok(balanced.every((p,i)=>Number.isFinite(p[1]) && (!i || p[0]>balanced[i-1][0])));
console.log('PASS pendulum recovery, lower gain failure and ordered finite motion frames');
