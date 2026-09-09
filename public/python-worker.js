/* Pyodide 0.27.7. The runtime is served with the app; edited code stays in this worker. */
importScripts('/python/pyodide.js');
let runtime;
const ready=loadPyodide({indexURL:'/python/'}).then(p=>{runtime=p;postMessage({type:'ready'});}).catch(error=>postMessage({type:'init-error',error:String(error)}));
self.onmessage=async({data})=>{
 if(data.type!=='run')return;
 await ready;
 if(!runtime)return;
 const start=performance.now();
 try{
  runtime.globals.set('__studio_source',data.code);
  const json=runtime.runPython(`
import json as _json, io as _io, traceback as _traceback, contextlib as _contextlib, math as _math
def _studio_execute(source):
    charts = []
    class Output(_io.StringIO):
        def write(self, text):
            if self.tell() + len(text) > 20000:
                raise RuntimeError("출력이 너무 많습니다. 반복 횟수나 print를 줄여주세요.")
            return super().write(text)
    output = Output()
    def plot(xs, ys, label="결과"):
        xs, ys = list(xs), list(ys)
        if len(xs) != len(ys) or not xs:
            raise ValueError("plot의 x와 y는 길이가 같은 비어 있지 않은 목록이어야 합니다.")
        if len(xs) > 2000 or len(charts) >= 8:
            raise ValueError("그래프는 최대 8개, 각 2,000개 점까지 표시합니다.")
        points = [[float(x), float(y)] for x,y in zip(xs,ys)]
        if not all(_math.isfinite(v) for p in points for v in p):
            raise ValueError("그래프에 무한대나 NaN이 있습니다. 학습률과 계산값을 확인하세요.")
        charts.append({"label": str(label), "points": points})
    scope={"__name__":"__main__", "plot":plot}
    error=None
    try:
        with _contextlib.redirect_stdout(output), _contextlib.redirect_stderr(output):
            exec(compile(source, "lesson.py", "exec"), scope)
    except BaseException:
        error = _traceback.format_exc(limit=5)
    return _json.dumps({"output":output.getvalue(),"charts":charts,"error":error},ensure_ascii=False)
_studio_execute(__studio_source)
`);
  postMessage({type:'result',id:data.id,...JSON.parse(json),elapsed:performance.now()-start});
 }catch(error){postMessage({type:'result',id:data.id,output:'',charts:[],error:String(error),elapsed:performance.now()-start});}
};
