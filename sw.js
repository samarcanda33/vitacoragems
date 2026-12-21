const C="bitacoragems-v6",DC="bitacoragems-data";
const FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==DC).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||e.request.url.startsWith("https://api.github.com/"))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok&&(new URL(e.request.url).origin===location.origin||e.request.url.includes("fonts.g"))){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match("index.html"))));
});
/* Avisos en segon pla (Android/Chrome amb l'app instal·lada): l'app desa la llista d'avisos i el mòbil desperta aquest codi de tant en tant */
const MES=["gen","febr","març","abr","maig","juny","jul","ag","set","oct","nov","des"];
const pad=n=>String(n).padStart(2,"0");
async function checkAvisos(){
  const c=await caches.open(DC),r=await c.match("avisos");if(!r)return;
  const items=await r.json(),s=await c.match("avisos-sent"),sent=s?await s.json():{};
  const n=new Date(),today=n.getFullYear()+"-"+pad(n.getMonth()+1)+"-"+pad(n.getDate()),hm=pad(n.getHours())+":"+pad(n.getMinutes());
  let changed=false;
  for(const t of items){
    const k=t.id+"|"+t.date+"|"+(t.time||"");if(sent[k])continue;
    if(!(t.date<today||(t.date===today&&(t.time?t.time<=hm:n.getHours()>=8))))continue;
    const[,m,d]=t.date.split("-").map(Number);
    const body=t.date<today?"Endarrerit des del "+d+" "+MES[m-1]:"Avui"+(t.time?" a les "+t.time:"");
    try{await self.registration.showNotification(t.text,{body,icon:"icon-192.png",badge:"icon-192.png",tag:t.id,vibrate:[200,100,200,100,300]});sent[k]=1;changed=true}catch(_){}
  }
  if(changed)await c.put("avisos-sent",new Response(JSON.stringify(sent),{headers:{"content-type":"application/json"}}));
}
self.addEventListener("periodicsync",e=>{if(e.tag==="avisos")e.waitUntil(checkAvisos())});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(L=>{for(const w of L)if("focus" in w)return w.focus();return clients.openWindow("./")}))});
