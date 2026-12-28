const prefix='mayuan-quiz-pages-',cacheName=prefix+'bf328122683375b0';
const root=new URL('./',self.location).href,allowed=new Set(['','index.html','login-18be07f197445416.js','practice-919c9efe25c0544c.bin','local.html'].map(s=>root+s));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 try{
   const cache=await caches.open(cacheName);
   await cache.addAll([new Request(root,{cache:'reload'}),root+'login-18be07f197445416.js',root+'practice-919c9efe25c0544c.bin']);
 }catch{}
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!allowed.has(req.url))return;
 event.respondWith((async()=>{
   const cache=await caches.open(cacheName);
   const k=req.url===root+'index.html'?root:req.url;
   const saved=await cache.match(k);
   if(saved&&k!==root)return saved;
   const control=new AbortController();
   const timer=saved?setTimeout(()=>control.abort(),3900):null;
   try{
     const result=await fetch(req,{signal:control.signal,cache:k===root?'no-cache':req.cache});
     if(result.ok){try{await cache.put(k,result.clone())}catch{}}
     return result.ok||!saved?result:saved;
   }catch{return saved||new Response('首次加载题库需要联网，请恢复网络后刷新。',{status:503,headers:{'content-type':'text/plain; charset=utf-8'}})}
   finally{clearTimeout(timer)}
 })());
});
