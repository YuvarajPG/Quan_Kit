// Cache only shared presentation assets. No account pages, identity, quiz data or auth redirects.
const CACHE="quantkit-art-v1";
const files=new Set(["/app-192.png","/app-512.png","/app-180.png","/logo.svg","/calc.svg","/fonts/400Regular.woff","/fonts/700Bold.woff"]);
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",event=>{
 const req=event.request,u=new URL(req.url);
 if(u.origin!==self.location.origin||req.method!=="GET")return;
 if(req.mode==="navigate"&&u.pathname==="/"){
  event.respondWith(fetch(req).catch(()=>new Response(
    '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>QuantKit</title><main style="font:16px/1.6 system-ui;max-width:415px;padding:30px;margin:14vh auto;color:#192345"><h1>QuantKit</h1><p>Connect to the internet to open your private practice space. Your saved progress is still on this device.</p><a href="/">Try again</a></main>',
    {headers:{"Content-Type":"text/html; charset=utf-8"}})));
 }else if(files.has(u.pathname)){
   event.respondWith((async()=>{
     const cache=await caches.open(CACHE);
     const previous=await cache.match(req);
     if(previous)return previous;
     const r=await fetch(req);
     if(r.ok&&!r.redirected&&/^(image|font)\//.test(r.headers.get("Content-Type")||""))await cache.put(req,r.clone()).catch(()=>{});
     return r;
   })());
 }
});
