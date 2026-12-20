const V='neon-d09de251',CORE=["./","ActivationExplorer-DMih0d68.js","GradientLab-BkedbCfl.js","LabApp-B3ejvGRv.css","LabApp-FTxI91fE.js","Learn-BrQPFLkj.js","LossLab-BNHAUBAD.js","MatrixLab-CgOIY0Lx.js","activations-BbIo33vR.js","gradient-Dht6Nxy9.js","icon-180.png","icon-192.png","icon-512.png","index-B1CjiB_Z.css","index-B3k2xuY8.js","index.html","losses-BU-ubirT.js","manifest.webmanifest","matrix-dgyvZCt7.js","packages.json","py-worker.js","pyodide.js","ui-DKdHo2CS.js"],HEAVY=["numpy-1.26.4-cp312-cp312-pyodide_2024_0_wasm32.whl","pyodide-lock.json","pyodide.asm.js","pyodide.asm.wasm","python_stdlib.zip"];
const H=r=>{if(!r||r.status===0||r.type==='opaque'||!r.headers)return r;const h=new Headers(r.headers);h.set('Cross-Origin-Opener-Policy','same-origin');h.set('Cross-Origin-Embedder-Policy','require-corp');return new Response(r.body,{status:r.status,statusText:r.statusText,headers:h})};
const req=f=>new Request(f,{cache:'reload'});
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(V);await c.addAll(CORE.map(req));await Promise.allSettled(HEAVY.map(f=>c.add(req(f))));self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V&&k.startsWith('neon-'))await caches.delete(k);await self.clients.claim();
const c=await caches.open(V);const ok=!!(await c.match('pyodide.asm.wasm'))&&!!(await c.match('python_stdlib.zip'));
for(const cl of await self.clients.matchAll())cl.postMessage({type:'sw',ok})})())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith((async()=>{const c=await caches.open(V);
if(r.mode==='navigate'){try{const n=await fetch(r);if(n.ok)c.put('./',n.clone());return H(n)}catch{return H((await c.match('./'))||(await c.match('index.html')))||Response.error()}}
const m=await c.match(r,{ignoreSearch:true});if(m)return H(m);
try{const n=await fetch(r);if(n.ok)c.put(r,n.clone());return H(n)}catch{return Response.error()}})())});
