// 기사는 항상 새로 받고, 인터넷이 안 될 때만 마지막으로 받은 화면을 보여준다
const C='manutd-daily-1',CORE=['./','old-trafford-800.jpg','apple-touch-icon.png','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('manutd-daily-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const save=(key,res)=>res.ok?caches.open(C).then(c=>c.put(key,res)).catch(()=>{}):0;
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  if(q.mode==='navigate'){
    if(!u.href.startsWith(self.registration.scope))return;
    const net=fetch(u.href,{cache:'no-cache'}).then(r=>{e.waitUntil(save('./',r.clone()));return r});
    e.waitUntil(net.catch(()=>{}));
    e.respondWith((async()=>{const old=await caches.match('./',{cacheName:C});if(!old)return net;
      // 5초 안에 답이 없거나 서버 오류면 마지막 화면
      const r=await Promise.race([net.catch(()=>0),new Promise(f=>setTimeout(f,5000))]);return r&&r.ok?r:old})());return}
  // 글꼴은 버전이 고정돼 있어 한 번 받으면 다시 받지 않는다
  if(u.host==='cdn.jsdelivr.net'){e.respondWith(caches.match(q.url,{cacheName:C}).then(o=>o||fetch(q).then(r=>{e.waitUntil(save(q.url,r.clone()));return r})));return}
  if(u.origin===location.origin&&/\.(jpg|png)$/.test(u.pathname))e.respondWith(fetch(q).then(r=>{e.waitUntil(save(q.url,r.clone()));return r}).catch(async()=>await caches.match(q.url,{cacheName:C})||(/old-trafford/.test(u.pathname)&&await caches.match('old-trafford-800.jpg',{cacheName:C}))||Response.error()));
});
