/* PMタスク Service Worker
   - アプリとしてインストールできるようにするための最小構成
   - 同じサイトのファイル(index.html・アイコン等)だけを「ネット優先・失敗時はキャッシュ」で扱う
   - GitHub API(タスクデータ)など別サイトへの通信には一切触れない。tasks.json もキャッシュしない */
const CACHE='pmtt-shell-v1';
self.addEventListener('install',e=>{self.skipWaiting();});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request, url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin||/tasks\.json/i.test(url.pathname))return;
  e.respondWith(fetch(req).then(res=>{
    if(res.ok&&res.type==='basic'){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy));}
    return res;
  }).catch(()=>caches.match(req).then(r=>r||(req.mode==='navigate'?caches.match('./'):undefined)).then(r=>r||Response.error())));
});
