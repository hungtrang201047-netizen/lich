const V="app-v7",CORE=["./","index.html","app.js","data.json","thu.ttf","manifest.json","icon-180.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:"reload"})))));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!=V&&n!="anh-v1").map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const r=e.request;// chỉ xử lý tệp của app; yêu cầu tới GitHub đi thẳng, không lưu lại
  if(r.method!="GET"||new URL(r.url).origin!=location.origin)return;
  const img=r.url.includes("/anh/");
  // ảnh: lấy bộ nhớ trước; mã và dữ liệu: lấy mạng trước để nhận bản mới
  const net=()=>(img?fetch(r):fetch(r.url,{cache:"no-cache"})).then(res=>{if(res.ok){const cp=res.clone();caches.open(img?"anh-v1":V).then(c=>c.put(r,cp))}return res});
  e.respondWith(img?caches.match(r).then(h=>h||net()):net().catch(()=>caches.match(r,{ignoreSearch:true})));
});
