const $=s=>document.querySelector(s);
const CAN="Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý".split(" "),CHI="Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi".split(" ");
const TRUC="Kiến Trừ Mãn Bình Định Chấp Phá Nguy Thành Thu Khai Bế".split(" ");
const THU=["Chủ Nhật","Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy"];
// màu gáy theo tháng dương; tháng 8, 9 nền vàng nên dùng chữ sẫm cho dễ đọc
const MAU=["#C62828","#E85D8E","#65A832","#009688","#E53935","#0288D1","#8055B5","#E9AA13","#CE8A13","#E66A24","#99613F","#244C86"];
const GOOD=[0,1,4,5,7,10];
// hướng xuất hành theo can của ngày: Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý
const HY=["Đông Bắc","Tây Bắc","Tây Nam","Nam","Đông Nam"],TAI=["Đông Nam","Đông Nam","Đông","Đông","Bắc","Nam","Tây Nam","Tây Nam","Tây","Tây Bắc"];
let DB,T0,LAST,cur=0,mon;
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){alert("Không lưu được trên máy này.")}}};
const utc=(y,m,d)=>Date.UTC(y,m-1,d)/864e5;
const date=i=>new Date((T0+i)*864e5);
const iso=i=>date(i).toISOString().slice(0,10);
const idx=s=>{const[a,b,c]=s.split("-").map(Number);return utc(a,b,c)-T0};
const clamp=i=>Math.max(0,Math.min(LAST,i));
const todayIdx=()=>{const n=new Date();return clamp(utc(n.getFullYear(),n.getMonth()+1,n.getDate())-T0)};
function info(i){
  const [D,M,Y,leap,than,truc,tk,hol,ph]=DB.days[i];
  const jd=T0+i+2440588,dc=(jd+9)%10,dz=(jd+1)%12,st=[8,10,0,2,4,6][dz%6],hours=[];
  for(let h=0;h<12;h++)if(GOOD.includes((h-st+12)%12))hours.push(`${CHI[h]} ${(23+2*h)%24}–${(1+2*h)%24}h`);
  return {D,M,Y,leap,than:DB.than[than],good:GOOD.includes(than),truc:TRUC[truc],tk:DB.tk[tk],hol:hol<0?null:DB.hol[hol],ph:DB.photo[ph],hours,
    day:CAN[dc]+" "+CHI[dz],month:CAN[(Y*12+M+3)%10]+" "+CHI[(M+1)%12],year:CAN[(Y+6)%10]+" "+CHI[(Y+8)%12],
    xung:CHI[(dz+6)%12],hy:HY[dc%5],tai:TAI[dc],
    bad:[3,7,13,18,22,27].includes(D)?"Tam nương":[5,14,23].includes(D)?"Nguyệt kỵ":null};
}
const path=n=>{const g=n.split("-")[0];return `anh/${g=="tet"?"le":g}/${n}.jpg`};
function photo(i){
  if(store.get("mode","d")=="d")return path(info(i).ph);
  const n=info(i).ph;if(/^(tet|le)-/.test(n))return path(n);   // ngày lễ, Tết giữ ảnh riêng
  const d=date(i);return path(info(clamp(utc(d.getUTCFullYear(),d.getUTCMonth()+1,15)-T0)).ph);
}
function theme(m){const s=document.documentElement.style;s.setProperty("--m",MAU[m]);s.setProperty("--on",(m==7||m==8)?"#1d1400":"#fff");s.setProperty("--tab",(m==7||m==8)?"#8a5a00":MAU[m])}
// các mốc sắp tới, tính từ hôm nay: mùng 1/rằm, hai cái Tết, sự kiện riêng gần nhất
function drawSoon(){
  const now=todayIdx(),find=f=>DB.days.findIndex((r,i)=>i>=now&&f(r,i));
  const ram=find(r=>r[0]==1||r[0]==15),am=find(r=>r[0]==1&&r[1]==1&&!r[3]),duong=find((r,i)=>iso(i).endsWith("-01-01"));
  const l=[[duong,"Tết Dương"],[am,"Tết Âm"]];
  if(ram!=am)l.push([ram,ram<0?"":DB.days[ram][0]==1?"Mùng 1":"Rằm"]);
  live().forEach(g=>{const i=dates(g,now)[0];if(i!=null)l.push([i,g.n,1])});
  const own=l.filter(x=>x[2]).sort((a,b)=>a[0]-b[0])[0];
  $("#soon").innerHTML="";
  l.filter(x=>x[0]>=0&&(!x[2]||x==own)).sort((a,b)=>a[0]-b[0]).forEach(([i,n])=>{const e=document.createElement("button");
    e.innerHTML=`<em>${i==now?"Đúng":"Còn"}</em><b>${i==now?"hôm nay":i-now+"<small> ngày</small>"}</b><span>${esc(n)}</span>`;e.onclick=()=>goTo(i);$("#soon").append(e)});
}
function render(){
  const d=date(cur),t=info(cur),m=d.getUTCMonth(),sun=d.getUTCDay()==0?" sun":"";
  theme(m);drawSoon();
  $("#sheet").innerHTML=`<button class="spine" onclick="show('month')">THÁNG ${m+1} • ${d.getUTCFullYear()}</button>
  ${t.hol?`<div class="hol">${t.hol}</div>`:""}
  <div class="thu${sun}">${THU[d.getUTCDay()]}</div><div class="num${sun}">${d.getUTCDate()}</div>
  <div class="pic" style="background-image:url('${photo(cur)}')"></div>
  <div class="lunar">${t.D} tháng ${t.M}${t.leap?" nhuận":""} âm lịch</div>
  <div class="cc">Ngày ${t.day} • Tháng ${t.month}<br>Năm ${t.year}${t.bad?` • <span class="bad">${t.bad}</span>`:""}</div>
  <div class="cols"><div class="${t.good?"good":"bad"}">${t.good?"Hoàng đạo":"Hắc đạo"}<small>${t.than}</small></div><div>Trực ${t.truc}<small>12 Trực</small></div><div>${t.tk}<small>Tiết khí</small></div></div>
  <div class="xh">Xung <b>${t.xung}</b> • Hỷ thần <b>${t.hy}</b> • Tài thần <b>${t.tai}</b></div>
  <div class="gio"><b>GIỜ HOÀNG ĐẠO</b>${t.hours.map(h=>`<span>${h}</span>`).join("")}</div>`;
  [-1,1].forEach(k=>new Image().src=photo(clamp(cur+k)));
}
let busy=false;
function flip(k){
  const n=clamp(cur+k),el=$("#sheet");if(n==cur||busy)return;busy=true;
  const out=k>0?"rotateX(70deg) translateY(-40px)":"translateX(105%) rotate(4deg)";
  el.animate([{transform:"none",opacity:1},{transform:out,opacity:0}],{duration:180,easing:"ease-in"}).onfinish=()=>{
    cur=n;render();el.animate([{transform:"scale(.96)",opacity:.3},{transform:"none",opacity:1}],{duration:160});busy=false};
}
function goTo(i){cur=clamp(i);render();show("today")}
function goToday(){goTo(todayIdx())}
let x0,y0;
$("#sheet").addEventListener("pointerdown",e=>{x0=e.clientX;y0=e.clientY});
$("#sheet").addEventListener("pointerup",e=>{if(x0==null)return;const dx=e.clientX-x0,dy=e.clientY-y0;x0=null;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy))flip(dx<0?1:-1)});
function drawMonth(){
  const [y,m]=mon;theme(m);const first=utc(y,m+1,1)-T0,n=utc(y,m+2,1)-T0-first;
  let h=`<div class="head"><button onclick="step(-1)">‹</button><span>Tháng ${m+1} • ${y}</span><button onclick="step(1)">›</button></div><div class="grid">`+["T2","T3","T4","T5","T6","T7","CN"].map(s=>`<span>${s}</span>`).join("");
  h+="<span></span>".repeat((date(first).getUTCDay()+6)%7);
  const now=todayIdx();
  for(let k=0;k<n;k++){const i=first+k,t=info(i),c=[t.good?"g":"b",i==now?"t":"",date(i).getUTCDay()==0?"sun":"",t.hol?"le":""].join(" ");
    h+=`<button class="${c}" onclick="goTo(${i})">${k+1}<small>${t.D==1||k==0?t.D+"/"+t.M:t.D}</small></button>`}
  $("#month").innerHTML=h+`</div><p class="note">Nền xanh: Hoàng đạo. Nền đỏ nhạt: Hắc đạo. Số đỏ: Chủ Nhật, ngày nghỉ. Chạm một ngày để xem tờ lịch.</p>`;
}
function step(k){let [y,m]=mon;m+=k;if(m<0){m=11;y--}if(m>11){m=0;y++}if(y<2026||y>2037)return;mon=[y,m];drawMonth()}
function s2l(){if($("#d1").value){const i=idx($("#d1").value);if(i<0||i>LAST)$("#cmsg").textContent="Chỉ tra được từ 2026 đến 2037.";else goTo(i)}}
function findLunar(D,M,Y,leap){return DB.days.findIndex(r=>r[0]==D&&r[1]==M&&r[2]==Y&&r[3]==leap)}
function l2s(){const i=findLunar(+$("#ld").value,+$("#lm").value,+$("#ly").value,+$("#ln").checked);
  if(i<0)$("#cmsg").textContent="Không có ngày âm này (kiểm tra ngày 30 hoặc tháng nhuận), hoặc ngoài khoảng 2026–2037.";else{$("#cmsg").textContent="";goTo(i)}}
const vn=i=>{const d=date(i);return `${THU[d.getUTCDay()]}, ${d.getUTCDate()}/${d.getUTCMonth()+1}/${d.getUTCFullYear()}`};
function find(){
  if(!$("#f1").value||!$("#f2").value)return;
  const a=clamp(idx($("#f1").value)),b=clamp(idx($("#f2").value)),out=[];
  for(let i=a;i<=b&&out.length<60;i++){const t=info(i),w=date(i).getUTCDay();
    if(t.good&&!t.bad&&(!$("#ftr").value||t.truc==$("#ftr").value)&&(!$("#fw").checked||w==0||w==6))
      out.push(`<button class="item" onclick="goTo(${i})"><span><b>${vn(i)}</b><br>${t.D}/${t.M} âm • ${t.day}</span><span>Trực ${t.truc}</span></button>`)}
  $("#fout").innerHTML=out.join("")||'<p class="note">Không có ngày phù hợp.</p>';
}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// sự kiện: k = am (hằng năm âm), duong (hằng năm dương), mot (một lần); x = đã xóa; t = lúc sửa cuối
const keyOf=g=>[g.k,g.d,g.m,g.k=="mot"?g.y:0,g.n].join("|");
function norm(l){return (Array.isArray(l)?l:[]).map(g=>g&&{n:String(g.n||"").slice(0,100),d:+g.d,m:+g.m,y:+g.y||0,k:["duong","mot"].includes(g.k)?g.k:"am",t:+g.t||0,x:g.x?1:0})
  .filter(g=>g&&g.n&&g.d>=1&&g.d<=(g.k=="am"?30:31)&&g.m>=1&&g.m<=12)}
const all=()=>norm(store.get("gio",[]));
const live=()=>all().filter(g=>!g.x);
function merge(a,b){const M=new Map();for(const g of [...a,...b]){const o=M.get(keyOf(g));if(!o||g.t>o.t||(g.t==o.t&&g.x))M.set(keyOf(g),g)}
  return [...M.values()].sort((p,q)=>keyOf(p)<keyOf(q)?-1:1)}
const monthLen=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate();
// âm: tháng thường, ngày 30 rơi vào tháng thiếu thì lấy 29; dương: 29/2 năm thường lấy 28/2
function dates(g,from){
  let l=[];
  if(g.k=="mot")l=[utc(g.y,g.m,g.d)-T0];
  else for(let y=2026;y<=2037;y++){
    if(g.k=="duong")l.push(utc(y,g.m,Math.min(g.d,monthLen(y,g.m)))-T0);
    else{let i=findLunar(g.d,g.m,y,0);if(i<0&&g.d==30)i=findLunar(29,g.m,y,0);l.push(i)}}
  return l.filter(i=>i>=0&&i>=from&&i<=LAST);
}
const label=g=>g.k=="am"?`${g.d}/${g.m} âm`:g.k=="duong"?`${g.d}/${g.m} dương`:`${g.d}/${g.m}/${g.y}`;
function drawG(){
  drawSoon();
  const now=todayIdx(),tet=DB.days.findIndex((r,i)=>i>=now&&r[0]==1&&r[1]==1&&!r[3]);
  const y=date(now).getUTCFullYear(),duong=utc(date(now).getUTCMonth()||date(now).getUTCDate()>1?y+1:y,1,1)-T0;
  $("#tet").innerHTML=[[duong,"Tết Dương lịch"],[tet,"Tết Nguyên đán"]].filter(([i])=>i>=0&&i<=LAST).sort((a,b)=>a[0]-b[0])
    .map(([i,n])=>`<div>${i==now?`<b>Hôm nay</b> là ${n}`:`<b>${i-now}</b> ngày nữa đến ${n}`}<small>${vn(i)}</small></div>`).join("");
  const l=live().map(g=>({g,i:dates(g,now)[0]})).sort((a,b)=>(a.i??1e9)-(b.i??1e9));
  $("#glist").innerHTML="";
  l.forEach(({g,i})=>{const e=document.createElement("div");e.className="item";
    e.innerHTML=`<span><b>${esc(g.n)}</b> (${label(g)})<br>${i==null?"Đã qua hoặc ngoài khoảng dữ liệu":vn(i)+" • "+(i==now?"<b>hôm nay</b>":"còn "+(i-now)+" ngày")}</span><button>Xóa</button>`;
    if(i!=null)e.firstChild.onclick=()=>goTo(i);
    e.lastChild.onclick=()=>delG(keyOf(g));$("#glist").append(e)});
  const has=!!store.get("gh","");$("#gh0").hidden=has;$("#gh1").hidden=!has;
}
function kindChange(){const one=$("#gk").value=="mot";$("#gdm").hidden=one;$("#gdate").hidden=!one;
  $("#ldm").textContent=$("#gk").value=="am"?"(âm)":"(dương)";$("#lmm").textContent=$("#ldm").textContent}
function save(l){store.set("gio",l);drawG();if(store.get("gh",""))sync()}
function addG(){const n=$("#gn").value.trim(),k=$("#gk").value;let d=+$("#gd").value,m=+$("#gm").value,y=0;
  if(k=="mot"){if(!$("#gdv").value)return alert("Chọn ngày.");[y,m,d]=$("#gdv").value.split("-").map(Number)}
  const max=k=="am"?30:monthLen(2028,m);
  if(!n||!(m>=1&&m<=12)||!(d>=1&&d<=max))return alert("Nhập đủ tên và ngày, tháng hợp lệ.");
  const g={n,d,m,y,k,t:Date.now(),x:0};save(merge(all().filter(o=>keyOf(o)!=keyOf(g)),[g]));$("#gn").value=""}
function delG(key){const l=all(),g=l.find(o=>keyOf(o)==key);if(!g||!confirm("Xóa “"+g.n+"”?"))return;g.x=1;g.t=Date.now();save(l)}
async function share(name,type,text){
  const f=new File([text],name,{type});
  if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name=="AbortError")return}}
  const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=name;a.click();
}
const c8=i=>iso(i).replaceAll("-","");
const vevent=(i,uid,title)=>["BEGIN:VEVENT",`UID:${uid}@lichviet`,"DTSTAMP:20260101T000000Z",`DTSTART;VALUE=DATE:${c8(i)}`,`DTEND;VALUE=DATE:${new Date((T0+i+1)*864e5).toISOString().slice(0,10).replaceAll("-","")}`,`SUMMARY:${title.replace(/[\\;,]/g,"\\$&").replace(/[\r\n]+/g," ")}`,"BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:Nhắc lịch","TRIGGER:-PT5H","END:VALARM","END:VEVENT"];
const calendar=(name,ev)=>share(name,"text/calendar",["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//LichViet//VI",...ev,"END:VCALENDAR"].join("\r\n"));
function ics(){
  const ev=[];live().forEach(g=>dates(g,todayIdx()).forEach(i=>ev.push(...vevent(i,`${c8(i)}-${g.d}-${g.m}-${encodeURIComponent(g.n).slice(0,40)}${g.k=="am"?"":"-"+g.k}`,`${g.n} (${label(g)})`))));
  if(!ev.length)return alert("Chưa có ngày nào sắp tới.");
  calendar("ngay-gio.ics",ev);
}
function backup(){share("lich-viet-sao-luu.json","application/json",JSON.stringify(live()))}
async function restore(el){try{const l=norm(JSON.parse(await el.files[0].text())).filter(g=>!g.x),now=Date.now();
  if(confirm(`Thay danh sách hiện tại bằng ${l.length} mục trong tệp?`))save(merge(all().map(g=>({...g,x:1,t:now})),l.map(g=>({...g,t:now+1}))))}catch(e){alert("Tệp không đúng định dạng.")}el.value=""}
// đồng bộ qua một Gist riêng (không công khai) trong tài khoản GitHub của người dùng
const FILE="lich-viet-du-lieu.json";
async function gh(path,opt={}){
  const r=await fetch("https://api.github.com"+path,{...opt,cache:"no-store",headers:{Accept:"application/vnd.github+json",Authorization:"Bearer "+store.get("gh","")}});
  if(!r.ok)throw Object.assign(new Error(),{status:r.status});return r.json();
}
async function findGist(){
  let found=null;
  for(let p=1;p<=10;p++){const l=await gh(`/gists?per_page=100&page=${p}`);for(const g of l)if(g.files[FILE]&&(!found||g.created_at<found.created_at))found=g;if(l.length<100)break}
  return found?.id;
}
async function syncOnce(retry){
  let id=store.get("gist","")||await findGist();
  if(!id){const g=await gh("/gists",{method:"POST",body:JSON.stringify({description:"Lịch Việt - dữ liệu ngày giỗ",public:false,files:{[FILE]:{content:JSON.stringify(all())}}})});store.set("gist",g.id);return}
  let f;
  try{f=(await gh("/gists/"+id)).files[FILE]}catch(e){if(e.status==404&&retry){store.set("gist","");return syncOnce(false)}throw e}
  let far=[];if(f){const text=f.truncated?await(await fetch(f.raw_url,{cache:"no-store"})).text():f.content;far=norm(JSON.parse(text))}
  const merged=merge(all(),far);store.set("gio",merged);
  if(JSON.stringify(merged)!=JSON.stringify(merge(far,[])))await gh("/gists/"+id,{method:"PATCH",body:JSON.stringify({files:{[FILE]:{content:JSON.stringify(merged)}}})});
  store.set("gist",id);
}
let queue=Promise.resolve();
function sync(){
  return queue=queue.then(async()=>{const s=$("#smsg");if(!store.get("gh",""))return;s.textContent="Đang đồng bộ…";
    try{await syncOnce(true);s.textContent="Đã đồng bộ lúc "+new Date().toLocaleTimeString("vi-VN",{hour:"2-digit",minute:"2-digit"})}
    catch(e){s.textContent=e.status==401?"Mã sai hoặc đã hết hạn. Bấm Ngắt rồi nhập mã mới.":e.status==403||e.status==404?"GitHub từ chối: mã cần có quyền gist.":!navigator.onLine?"Không có mạng. Sẽ đồng bộ khi bấm lại.":"Đồng bộ chưa được, thử lại sau."}
    drawG()});
}
function setToken(){const v=$("#gt").value.trim();if(!v)return;store.set("gh",v);store.set("gist","");$("#gt").value="";drawG();sync()}
function unlink(){if(!confirm("Ngắt đồng bộ trên máy này? Ngày giỗ trên máy vẫn giữ nguyên."))return;store.set("gh","");store.set("gist","");$("#smsg").textContent="";drawG()}
function span(){const a=$("#k1").value,b=$("#k2").value;if(!a||!b)return;
  const n=Math.abs(idx(b)-idx(a));$("#kout").textContent=`${n} ngày`+(n>=7?` (${Math.floor(n/7)} tuần ${n%7} ngày)`:"")}
async function offline(){
  const msg=$("#omsg");if(!("caches" in window))return msg.textContent="Trình duyệt không hỗ trợ.";
  const c=await caches.open("anh-v1");let n=0,err=0;
  for(const p of DB.photo){const u=path(p);try{if(!await c.match(u))await c.add(u)}catch(e){err++}msg.textContent=`Đã tải ${++n}/${DB.photo.length} ảnh`}
  msg.textContent=err?`Còn thiếu ${err} ảnh, hãy bấm lại khi có mạng.`:"Đã tải đủ. Dùng được khi không có mạng.";
}
const TABS=[["today","📅","Hôm nay"],["month","🗓️","Tháng"],["conv","🔄","Đổi ngày"],["find","⭐","Ngày đẹp"],["gio","🕯️","Ngày giỗ"]];
function show(id){
  document.querySelectorAll(".view").forEach(v=>v.classList.toggle("on",v.id==id));
  document.querySelectorAll("nav button").forEach((b,k)=>b.classList.toggle("on",TABS[k][0]==id));
  const d=date(cur);theme(d.getUTCMonth());
  if(id=="month")drawMonth();if(id=="gio")drawG();
}
$("nav").innerHTML=TABS.map(([id,i,n])=>`<button onclick="${id=="today"?"goToday()":id=="month"?"openMonth()":`show('${id}')`}"><i>${i}</i>${n}</button>`).join("");
function openMonth(){const d=date(cur);mon=[d.getUTCFullYear(),d.getUTCMonth()];show("month")}
fetch("data.json").then(r=>r.json()).then(j=>{
  DB=j;const[a,b,c]=j.start.split("-").map(Number);T0=utc(a,b,c);LAST=j.days.length-1;cur=todayIdx();
  const d=date(cur);mon=[d.getUTCFullYear(),d.getUTCMonth()];
  $("#d1").value=iso(cur);$("#f1").value=iso(cur);$("#f2").value=iso(clamp(cur+60));$("#ly").value=d.getUTCFullYear();
  $("#sub").href="webcal://"+location.host+location.pathname.replace(/[^/]*$/,"")+"mung1-ram.ics";
  $("#k1").value=iso(cur);$("#k2").value=iso(cur);span();kindChange();
  TRUC.forEach(t=>$("#ftr").add(new Option(t,t)));
  $("#mode").value=store.get("mode","d");$("#mode").onchange=e=>{store.set("mode",e.target.value);render()};
  render();show("today");if(store.get("gh",""))sync();
  let last=todayIdx();document.addEventListener("visibilitychange",()=>{if(document.hidden)return;if(store.get("gh",""))sync();if(todayIdx()!=last){last=todayIdx();goToday()}});
});
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js");
