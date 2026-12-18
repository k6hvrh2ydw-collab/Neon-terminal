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
const availP=fetch(base+'packages.json').then(r=>r.ok?r.json():{}).catch(()=>({}));
const loaded=new Set(),HINT=['pandas','scipy','matplotlib','sklearn','torch','tensorflow'];
async function loadNeeded(files){const avail=await availP;const need=new Set();
for(const c of Object.values(files))for(const x of c.matchAll(/^[ \t]*(?:import|from)[ \t]+([A-Za-z_]\w*)/gm))need.add(x[1]);
for(const n of need){if(avail[n]){if(loaded.has(n))continue;post('out',{text:'Chargement de '+n+'…',info:true});
try{await py.loadPackage(n,{messageCallback:()=>{},errorCallback:()=>{}});loaded.add(n)}catch(err){post('out',{text:'Échec du chargement de '+n+' : '+(err&&err.message||err),err:true})}}
else if(HINT.includes(n))post('out',{text:n+' n’est pas inclus dans cette version de l’app.',info:true})}}
let py,ctl,dat,intr,gotInit;const initP=new Promise(r=>gotInit=r);
const ready=(async()=>{await initP;py=await loadPyodide({indexURL:base,stdout:s=>post('out',{text:s}),stderr:s=>post('out',{text:s,err:true})});if(ctl){py.setStdin({stdin:()=>{Atomics.store(ctl,0,0);post('input');Atomics.wait(ctl,0,0);const n=ctl[1];if(n<0)return null;return new TextDecoder().decode(dat.slice(0,n))}});py.setInterruptBuffer(intr)}else py.runPython(NOINPUT);post('ready',{rich:!!ctl})})().catch(e=>post('fatal',{text:String(e&&e.message||e)}));
onmessage=async e=>{const m=e.data;if(m.type==='init'){ctl=m.ctl&&new Int32Array(m.ctl);dat=m.dat&&new Uint8Array(m.dat);intr=m.intr&&new Uint8Array(m.intr);gotInit();return}
await ready;if(!py)return;const {files,entry}=m;if(intr)intr[0]=0;
try{py.runPython(SETUP);
for(const [p,c] of Object.entries(files)){const full='/proj/'+p;py.FS.mkdirTree(full.slice(0,full.lastIndexOf('/')));py.FS.writeFile(full,c)}
await loadNeeded(files);py.globals.set('_entry',entry);await py.runPythonAsync(RUNNER)}
catch(err){post('out',{text:String(err&&err.message||err),err:true})}
post('done')};
