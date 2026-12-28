const $=s=>document.querySelector(s);
const CAN="Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý".split(" "),CHI="Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi".split(" ");
const TRUC="Kiến Trừ Mãn Bình Định Chấp Phá Nguy Thành Thu Khai Bế".split(" ");
const THU=["Chủ Nhật","Thứ Hai","Thứ Ba","Thứ Tư","Thứ Năm","Thứ Sáu","Thứ Bảy"];
// màu gáy theo tháng dương; tháng 8, 9 nền vàng nên dùng chữ sẫm cho dễ đọc
const MAU=["#C62828","#E85D8E","#65A832","#009688","#E53935","#0288D1","#8055B5","#E9AA13","#CE8A13","#E66A24","#99613F","#244C86"];
const GOOD=[0,1,4,5,7,10];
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
    bad:[3,7,13,18,22,27].includes(D)?"Tam nương":[5,14,23].includes(D)?"Nguyệt kỵ":null};
}
const path=n=>{const g=n.split("-")[0];return `anh/${g=="tet"?"le":g}/${n}.jpg`};
function photo(i){
  if(store.get("mode","d")=="d")return path(info(i).ph);
  const n=info(i).ph;if(/^(tet|le)-/.test(n))return path(n);   // ngày lễ, Tết giữ ảnh riêng
  const d=date(i);return path(info(clamp(utc(d.getUTCFullYear(),d.getUTCMonth()+1,15)-T0)).ph);
}
function theme(m){const s=document.documentElement.style;s.setProperty("--m",MAU[m]);s.setProperty("--on",(m==7||m==8)?"#1d1400":"#fff");s.setProperty("--tab",(m==7||m==8)?"#8a5a00":MAU[m])}
function render(){
  const d=date(cur),t=info(cur),m=d.getUTCMonth(),sun=d.getUTCDay()==0?" sun":"";
  theme(m);
  $("#sheet").innerHTML=`<button class="spine" onclick="show('month')">THÁNG ${m+1} • ${d.getUTCFullYear()}</button>
  <div class="body"><div class="bg" style="background-image:url('${photo(cur)}')"></div>
  ${t.hol?`<div class="hol">${t.hol}</div>`:""}
  <div class="thu${sun}">${THU[d.getUTCDay()]}</div><div class="num${sun}">${d.getUTCDate()}</div>
  <div class="lunar">${t.D} tháng ${t.M}${t.leap?" nhuận":""} âm lịch</div>
  <div class="cc">Ngày ${t.day} • Tháng ${t.month}<br>Năm ${t.year}${t.bad?` • <span class="bad">${t.bad}</span>`:""}</div>
  <div class="cols"><div class="${t.good?"good":"bad"}"><small>Loại ngày</small>${t.good?"Hoàng đạo":"Hắc đạo"}<small>${t.than}</small></div><div><small>Trực</small>${t.truc}</div><div><small>Tiết khí</small>${t.tk}</div></div>
  <div class="gio"><b>GIỜ HOÀNG ĐẠO</b>${t.hours.map(h=>`<span>${h}</span>`).join("")}</div></div>`;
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
// mỗi năm âm một lần: tháng thường; ngày 30 rơi vào tháng thiếu thì lấy ngày 29
function dates(g,from){const out=[];for(let y=2026;y<=2037;y++){let i=findLunar(g.d,g.m,y,0);if(i<0&&g.d==30)i=findLunar(29,g.m,y,0);if(i>=from)out.push(i)}return out}
function drawG(){
  const l=store.get("gio",[]),now=todayIdx();
  $("#glist").innerHTML=l.map((g,k)=>{const n=dates(g,now)[0];return `<div class="item"><span onclick="${n==null?"":`goTo(${n})`}"><b>${esc(g.n)}</b> (${+g.d}/${+g.m} âm)<br>${n==null?"Ngoài khoảng dữ liệu":vn(n)+" • còn "+(n-now)+" ngày"}</span><button onclick="delG(${k})">Xóa</button></div>`}).join("");
}
function addG(){const n=$("#gn").value.trim(),d=+$("#gd").value,m=+$("#gm").value;
  if(!n||!(d>=1&&d<=30)||!(m>=1&&m<=12))return alert("Nhập đủ tên, ngày âm (1–30), tháng âm (1–12).");
  store.set("gio",[...store.get("gio",[]),{n,d,m}]);$("#gn").value="";drawG()}
function delG(k){const l=store.get("gio",[]);if(!confirm("Xóa “"+l[k].n+"”?"))return;l.splice(k,1);store.set("gio",l);drawG()}
async function share(name,type,text){
  const f=new File([text],name,{type});
  if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name=="AbortError")return}}
  const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=name;a.click();
}
function ics(){
  const l=store.get("gio",[]);if(!l.length)return alert("Chưa có ngày nào.");
  const c=i=>iso(i).replaceAll("-",""),out=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//LichViet//VI"];
  l.forEach(g=>dates(g,todayIdx()).forEach(i=>out.push("BEGIN:VEVENT",`UID:${c(i)}-${g.d}-${g.m}-${encodeURIComponent(g.n).slice(0,40)}@lichviet`,"DTSTAMP:20260101T000000Z",`DTSTART;VALUE=DATE:${c(i)}`,`DTEND;VALUE=DATE:${new Date((T0+i+1)*864e5).toISOString().slice(0,10).replaceAll("-","")}`,`SUMMARY:${g.n.replace(/[\\;,]/g,"\\$&")} (${g.d}/${g.m} âm)`,"BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:Nhắc ngày âm lịch","TRIGGER:-P1D","END:VALARM","END:VEVENT")));
  share("ngay-gio.ics","text/calendar",out.concat("END:VCALENDAR").join("\r\n"));
}
function backup(){share("lich-viet-sao-luu.json","application/json",JSON.stringify(store.get("gio",[])))}
async function restore(el){try{const l=JSON.parse(await el.files[0].text()).filter(g=>g.n&&g.d>=1&&g.d<=30&&g.m>=1&&g.m<=12).map(g=>({n:String(g.n),d:+g.d,m:+g.m}));
  if(confirm(`Thay danh sách hiện tại bằng ${l.length} mục trong tệp?`)){store.set("gio",l);drawG()}}catch(e){alert("Tệp không đúng định dạng.")}el.value=""}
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
  TRUC.forEach(t=>$("#ftr").add(new Option(t,t)));
  $("#mode").value=store.get("mode","d");$("#mode").onchange=e=>{store.set("mode",e.target.value);render()};
  render();show("today");
  let last=todayIdx();document.addEventListener("visibilitychange",()=>{if(!document.hidden&&todayIdx()!=last){last=todayIdx();goToday()}});
});
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js");
