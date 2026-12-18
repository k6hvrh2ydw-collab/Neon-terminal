// Moteur Python : Pyodide dans un Web Worker (ne bloque jamais l'interface).
const base=new URL('./',self.location.href).href;
importScripts(base+'pyodide.js');
const post=(type,x={})=>postMessage({type,...x});
const SETUP=["import os,shutil,sys","os.chdir('/')","shutil.rmtree('/proj',ignore_errors=True)","os.makedirs('/proj',exist_ok=True)","os.chdir('/proj')","if '/proj' not in sys.path: sys.path.insert(0,'/proj')"].join('\n');
const RUNNER=["import runpy,sys,traceback",
"for _m in [m for m,v in list(sys.modules.items()) if str(getattr(v,'__file__','') or '').startswith('/proj')]: del sys.modules[_m]",
"try:","    runpy.run_path('/proj/'+_entry,run_name='__main__')","except SystemExit:","    pass",
"except BaseException as _e:","    _tb=_e.__traceback__",
"    while _tb and not str(_tb.tb_frame.f_code.co_filename).startswith('/proj'): _tb=_tb.tb_next",
"    print(''.join(traceback.format_exception(type(_e),_e,_tb)).replace('/proj/',''),file=sys.stderr,end='')"].join('\n');
const NOINPUT=["import builtins","def _no_input(prompt=''):","    raise EOFError(\"input() n'est pas disponible dans cette version : mettez les valeurs dans le code.\")","builtins.input=_no_input"].join('\n');
let py;
const ready=(async()=>{py=await loadPyodide({indexURL:base,stdout:s=>post('out',{text:s}),stderr:s=>post('out',{text:s,err:true})});py.runPython(NOINPUT);post('ready')})().catch(e=>post('fatal',{text:String(e&&e.message||e)}));
onmessage=async e=>{await ready;if(!py)return;const {files,entry}=e.data;
try{py.runPython(SETUP);
for(const [p,c] of Object.entries(files)){const full='/proj/'+p;py.FS.mkdirTree(full.slice(0,full.lastIndexOf('/')));py.FS.writeFile(full,c)}
py.globals.set('_entry',entry);await py.runPythonAsync(RUNNER)}
catch(err){post('out',{text:String(err&&err.message||err),err:true})}
post('done')};
