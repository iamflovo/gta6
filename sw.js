// Leonida Pro Guide – Version 23.12. 05:09
const CACHE='leonida-20261223050906';
const ASSETS=['./','index.html','manifest.json','three.min.js','icon-192-v3.png','icon-512-v3.png','apple-touch-icon-v3.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(ASSETS.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>{if(!r.ok)throw new Error(u+' '+r.status);return c.put(u==='./'?'index.html':u,r)})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!=='leo-map').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Seiten: Netz mit 3,5 s Zeitlimit; nur gültige HTML-Antworten werden genommen und gespeichert, sonst die gespeicherte App (verhindert GitHub-Fehlerseiten und Hänger)
function goodHtml(r){return r&&r.ok&&r.status===200&&(r.headers.get('content-type')||'').includes('text/html')}
async function page(req){const cache=await caches.open(CACHE);const cached=await cache.match('index.html');
 const net=fetch(req,{cache:'no-store'}).then(r=>{if(goodHtml(r)){cache.put('index.html',r.clone());return r}return null}).catch(()=>null);
 if(!cached){const r=await net;return r||fetch(req)}
 const quick=await Promise.race([net,new Promise(res=>setTimeout(()=>res('slow'),3500))]);
 return (quick&&quick!=='slow')?quick:cached}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin&&(r.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('/'))){e.respondWith(page(r));return}
 e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok&&(u.origin===location.origin||u.host.includes('fonts.g'))){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>m||Response.error())));
});
