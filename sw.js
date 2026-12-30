// Meu 2027: cache do app para uso offline.
// v2: troca o cache antigo para o ícone e as cores novas aparecerem.
const CACHE='meu2027-shell-v2';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];

// Instala guardando cada arquivo. Se algum faltar no GitHub, os outros continuam sendo guardados.
self.addEventListener('install',e=>e.waitUntil(
  caches.open(CACHE)
    .then(c=>Promise.all(ASSETS.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{}))))
    .then(()=>self.skipWaiting())
));

// Apaga os caches antigos do app (v1 e anteriores).
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys()
    .then(keys=>Promise.all(keys.filter(k=>k.startsWith('meu2027-shell-')&&k!==CACHE).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim())
));

// Páginas: tenta a internet primeiro (versão nova) e usa o cache se estiver offline.
// Outros arquivos: usa o cache e busca na internet se não tiver.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request).then(r=>{
      if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put('./index.html',copy));}
      return r;
    }).catch(()=>caches.match('./index.html')));
  }else{
    e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request)));
  }
});
