// Restricted educational Python: only math/random/statistics imports, no files or networking.
importScripts('/python/pyodide.js');
let runtime;
const ready=loadPyodide({indexURL:'/python/'}).then(p=>{runtime=p;postMessage({type:'ready'});}).catch(e=>postMessage({type:'init-error',error:String(e)}));
self.onmessage=async({data})=>{
 if(data.type!=='run'||typeof data.code!=='string')return;
 await ready;if(!runtime)return;
 if(data.code.length>20000){postMessage({type:'result',output:'',charts:[],error:'코드는 20,000자까지 실행합니다.'});return;}
 try{runtime.globals.set('_source',data.code);const result=runtime.runPython(`
import ast, json, io, contextlib, math, random, statistics
def run_lesson(source):
    output=io.StringIO()
    charts=[]
    modules={'math':math,'random':random,'statistics':statistics}
    def safe_import(name, *args, **kwargs):
        if name not in modules: raise ValueError('math, random, statistics만 사용할 수 있습니다.')
        return modules[name]
    def plot(xs, ys, label='결과'):
        xs,ys=list(xs),list(ys)
        if not xs or len(xs)!=len(ys) or len(xs)>2000 or len(charts)>=6: raise ValueError('그래프는 최대 6개, 각 2,000개의 점까지 지원합니다.')
        points=[[float(x),float(y)] for x,y in zip(xs,ys)]
        if not all(math.isfinite(v) for p in points for v in p): raise ValueError('그래프에 NaN 또는 무한대가 있습니다.')
        charts.append({'label':str(label)[:100],'points':points})
    def print_limited(*args,**kwargs):
        if output.tell()>20000: raise ValueError('출력이 너무 많습니다.')
        print(*args,**kwargs)
    error=None
    try:
        tree=ast.parse(source)
        for node in ast.walk(tree):
            if isinstance(node,(ast.Import,ast.ImportFrom)):
                names=[a.name for a in node.names] if isinstance(node,ast.Import) else [node.module]
                if any(n not in modules for n in names): raise ValueError('외부 패키지, 파일, 네트워크는 사용할 수 없습니다.')
            if isinstance(node,ast.Attribute) and node.attr.startswith('_'): raise ValueError('내부 속성 접근은 지원하지 않습니다.')
            if isinstance(node,ast.Name) and node.id.startswith('_'): raise ValueError('밑줄로 시작하는 내부 이름은 사용할 수 없습니다.')
        allowed={'__import__':safe_import,'print':print_limited,'range':range,'len':len,'list':list,'dict':dict,'tuple':tuple,'set':set,'float':float,'int':int,'str':str,'bool':bool,'abs':abs,'min':min,'max':max,'sum':sum,'round':round,'enumerate':enumerate,'zip':zip,'sorted':sorted,'all':all,'any':any,'reversed':reversed,'Exception':Exception,'ValueError':ValueError}
        with contextlib.redirect_stdout(output),contextlib.redirect_stderr(output):
            exec(compile(tree,'paper_lab.py','exec'),{'__builtins__':allowed,'plot':plot})
    except BaseException as exc:
        error=type(exc).__name__+': '+str(exc)
    return json.dumps({'output':output.getvalue()[:20000],'charts':charts,'error':error},ensure_ascii=False)
run_lesson(_source)
`);postMessage({type:'result',...JSON.parse(result)});}catch(e){postMessage({type:'result',output:'',charts:[],error:String(e)});}
};
