// Guarda só o "esqueleto" da app (index, app.js, style.css). Nunca toca em pedidos à API (outro domínio).
const C='ponto-shell';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin)return;
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put('./',y))}return x}).catch(()=>caches.match('./')));return}
 if(/\/(app\.js|style\.css)$/.test(u.pathname))e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(r);if(hit)return hit;const x=await fetch(r);if(x.ok){for(const k of await c.keys())if(new URL(k.url).pathname===u.pathname)await c.delete(k);await c.put(r,x.clone())}return x}))});
self.addEventListener('push',e=>{
 let d={};try{d=e.data.json()}catch{}
 e.waitUntil(self.registration.showNotification(d.title||'Ponto',{body:d.body||'',icon:'./icon-192.png',badge:'./icon-192.png',data:{url:d.url||'./'},tag:d.tag||undefined}));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 const url=(e.notification.data&&e.notification.data.url)||'./';
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
  for(const c of cs){try{const u=new URL(c.url);if(u.origin===location.origin){c.focus();if('navigate'in c)return c.navigate(url);return}}catch{}}
  return self.clients.openWindow(url);
 }));
});
