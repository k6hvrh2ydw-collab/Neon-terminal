const V='neon-7908e617',CORE=["./","icon-180.png","icon-192.png","icon-512.png","index-C6mizIIr.js","index-CKS2i4Rz.css","index.html","manifest.webmanifest","py-worker.js","pyodide.js"],HEAVY=["pyodide-lock.json","pyodide.asm.js","pyodide.asm.wasm","python_stdlib.zip"];
const req=f=>new Request(f,{cache:'reload'});
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(V);await c.addAll(CORE.map(req));await Promise.allSettled(HEAVY.map(f=>c.add(req(f))));self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V&&k.startsWith('neon-'))await caches.delete(k);await self.clients.claim();
const c=await caches.open(V);const ok=!!(await c.match('pyodide.asm.wasm'))&&!!(await c.match('python_stdlib.zip'));
for(const cl of await self.clients.matchAll())cl.postMessage({type:'sw',ok})})())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith((async()=>{const c=await caches.open(V);
if(r.mode==='navigate'){try{const n=await fetch(r);if(n.ok)c.put('./',n.clone());return n}catch{return(await c.match('./'))||(await c.match('index.html'))||Response.error()}}
const m=await c.match(r,{ignoreSearch:true});if(m)return m;
try{const n=await fetch(r);if(n.ok)c.put(r,n.clone());return n}catch{return Response.error()}})())});
