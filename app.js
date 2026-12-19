const $=s=>document.querySelector(s);
const KEY="my-life-planner-v2";
const OLD_KEY="my-life-planner-v1";
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
const dateKey=today();
const moodNames={"😞":"حزين / زهجان","😕":"متضايق","😐":"عادي","😊":"مبسوط","🤩":"سعيد جداً"};
function load(){
 try{
  let saved=localStorage.getItem(KEY);
  if(saved)return normalize(JSON.parse(saved));
  const old=JSON.parse(localStorage.getItem(OLD_KEY)||"null");
  if(old?.days){
   const migrated={days:{},habitNames:["المحافظة على الصلاة","قراءة القرآن","شرب كمية كافية من الماء","الإنجليزية","التعلم والتطوير"]};
   Object.entries(old.days).forEach(([date,d])=>{
    const oldHabits={};Object.entries(d.habits||{}).forEach(([k,v])=>{oldHabits[/^\d+$/.test(k)?(migrated.habitNames[Number(k)]||k):k]=v});
    migrated.days[date]={...d,tasks:(d.tasks||[]).map(t=>({...t,status:t.status||(t.done?"done":"pending")})),habits:oldHabits,moodReason:d.moodReason||""};
   });
   return migrated;
  }
  return {days:{},habitNames:["المحافظة على الصلاة","قراءة القرآن","شرب كمية كافية من الماء","الإنجليزية","التعلم والتطوير"]};
 }catch{return {days:{},habitNames:["المحافظة على الصلاة","قراءة القرآن","شرب كمية كافية من الماء","الإنجليزية","التعلم والتطوير"]}}
}
function normalize(x){x.days ||= {};x.habitNames ||= ["المحافظة على الصلاة","قراءة القرآن","شرب كمية كافية من الماء","الإنجليزية","التعلم والتطوير"];Object.values(x.days).forEach(d=>{d.tasks ||= [];d.tasks.forEach(t=>{t.status ||= t.done?"done":"pending"});d.habits ||= {};d.moodReason ||= "";});return x}
let data=load();
function save(){localStorage.setItem(KEY,JSON.stringify(data))}
function day(key=dateKey){if(!data.days[key])data.days[key]={tasks:[],habits:{},mood:"",moodReason:"",rating:7,gratitude:"",reflection:""};return data.days[key]}
function dateLabel(){return new Intl.DateTimeFormat("ar",{weekday:"long",year:"numeric",month:"long",day:"numeric"}).format(new Date())}
function uid(){return crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random())}
$("#todayLabel").textContent=dateLabel();
function renderTasks(){
 const d=day(),list=$("#taskList");list.innerHTML="";
 d.tasks.forEach(t=>{
  const el=document.createElement("div");el.className="task";
  const main=document.createElement("div");main.className="task-main";
  const name=document.createElement("div");name.className="task-name";name.textContent=t.name;
  const time=document.createElement("div");time.className="task-time";time.textContent=t.time||"";
  const select=document.createElement("select");select.className="task-status";select.setAttribute("aria-label","حالة المهمة");
  [["done","مكتملة"],["partial","مكتملة جزئياً"],["pending","غير مكتملة"]].forEach(([v,l])=>{const o=document.createElement("option");o.value=v;o.textContent=l;select.append(o)});
  select.value=t.status||"pending";select.onchange=()=>{t.status=select.value;t.done=t.status==="done";save();render()};
  main.append(name,time);const del=document.createElement("button");del.className="delete";del.textContent="×";del.setAttribute("aria-label","حذف المهمة");del.onclick=()=>{d.tasks=d.tasks.filter(x=>x.id!==t.id);save();render()};
  el.append(main,select,del);list.append(el);
 });
 $("#emptyTasks").classList.toggle("hidden",d.tasks.length>0);
}
$("#taskForm").onsubmit=e=>{e.preventDefault();const name=$("#taskInput").value.trim();if(!name)return;day().tasks.push({id:uid(),name,time:$("#taskTime").value,status:"pending"});$("#taskInput").value="";save();render()};
function renderHabits(){
 const d=day(),list=$("#habitList");list.innerHTML="";
 data.habitNames.forEach((name,i)=>{
  const row=document.createElement("div");row.className="habit";
  const input=document.createElement("input");input.type="checkbox";input.checked=!!d.habits[name];input.setAttribute("aria-label","تسجيل الالتزام بالعادة");input.onchange=()=>{d.habits[name]=input.checked;save();render()};
  const span=document.createElement("span");span.className="habit-name";span.textContent=name;
  const edit=document.createElement("button");edit.className="mini-btn";edit.textContent="تعديل";edit.onclick=()=>{const next=prompt("عدّلي اسم العادة:",name);if(next===null)return;const clean=next.trim();if(!clean)return;if(data.habitNames.includes(clean)&&clean!==name){alert("العادة موجودة بالفعل.");return}data.habitNames[i]=clean;Object.values(data.days).forEach(x=>{if(x.habits&&Object.hasOwn(x.habits,name)){x.habits[clean]=x.habits[name];delete x.habits[name]}});save();render()};
  const del=document.createElement("button");del.className="mini-btn delete-habit";del.textContent="حذف";del.onclick=()=>{if(!confirm(`تحذفي عادة "${name}" من قائمتك؟`))return;data.habitNames=data.habitNames.filter(x=>x!==name);save();render()};
  row.append(input,span,edit,del);list.append(row);
 });
 $("#habitCount").textContent=`${data.habitNames.filter(n=>d.habits[n]).length} / ${data.habitNames.length}`;
}
$("#habitForm").onsubmit=e=>{e.preventDefault();const v=$("#habitInput").value.trim();if(!v)return;if(data.habitNames.includes(v)){alert("العادة دي موجودة بالفعل.");return}data.habitNames.push(v);$("#habitInput").value="";save();render()};
function renderReview(){
 const d=day();$("#rating").value=d.rating||7;$("#ratingValue").textContent=$("#rating").value;
 $("#gratitude").value=d.gratitude||"";$("#reflection").value=d.reflection||"";$("#moodReason").value=d.moodReason||"";
 document.querySelectorAll("[data-mood]").forEach(b=>b.classList.toggle("selected",b.dataset.mood===d.mood));
 $("#moodLabel").textContent=d.mood?`مزاجك: ${moodNames[d.mood]||d.mood}`:"اختاري المزاج الأقرب ليكِ.";
}
document.querySelectorAll("[data-mood]").forEach(b=>b.onclick=()=>{day().mood=b.dataset.mood;save();renderReview()});
$("#rating").oninput=()=>$("#ratingValue").textContent=$("#rating").value;
$("#saveReview").onclick=()=>{const d=day();d.moodReason=$("#moodReason").value.trim();d.rating=Number($("#rating").value);d.gratitude=$("#gratitude").value;d.reflection=$("#reflection").value;save();$("#savedMessage").textContent="تم حفظ تقييم اليوم 💚";renderStats()};
let activePeriod="week";
document.querySelectorAll(".period").forEach(b=>b.onclick=()=>{activePeriod=b.dataset.period;document.querySelectorAll(".period").forEach(x=>x.classList.toggle("active",x===b));renderStats()});
function dateRange(period){
 const now=new Date(),start=new Date(now),end=new Date(now);
 if(period==="week"){const dayNo=(now.getDay()+6)%7;start.setDate(now.getDate()-dayNo);end.setDate(start.getDate()+6)}
 else{start.setDate(1);end.setMonth(now.getMonth()+1,0)}
 start.setHours(0,0,0,0);end.setHours(23,59,59,999);return {start,end};
}
function keyDate(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
function periodDays(){
 const {start,end}=dateRange(activePeriod),out=[];
 for(let d=new Date(start);d<=end;d.setDate(d.getDate()+1)){const k=keyDate(d);if(data.days[k])out.push({key:k,date:new Date(d),item:data.days[k]})}
 return out;
}
function renderStats(){
 const entries=periodDays(),tasks=entries.flatMap(x=>x.item.tasks||[]);
 const done=tasks.filter(t=>(t.status|| (t.done?"done":"pending"))==="done").length;
 const partial=tasks.filter(t=>t.status==="partial").length;
 const pending=tasks.length-done-partial;
 $("#doneTasks").textContent=done;$("#partialTasks").textContent=partial;$("#pendingTasks").textContent=pending;$("#totalTasks").textContent=tasks.length;
 const checks={},opportunities=entries.length*data.habitNames.length;let totalChecks=0;
 data.habitNames.forEach(n=>checks[n]=0);
 entries.forEach(({item})=>data.habitNames.forEach(n=>{if(item.habits?.[n]){checks[n]++;totalChecks++}}));
 $("#habitChecks").textContent=totalChecks;$("#habitOpportunities").textContent=opportunities;$("#habitRate").textContent=opportunities?Math.round(totalChecks/opportunities*100)+"%":"0%";
 const sorted=Object.entries(checks).sort((a,b)=>b[1]-a[1]);$("#topHabit").textContent=sorted.length&&sorted[0][1]>0?`${sorted[0][0]} (${sorted[0][1]})`:"—";
 const hb=$("#habitBreakdown");hb.innerHTML="";sorted.forEach(([n,c])=>{const row=document.createElement("div");row.className="report-row";const a=document.createElement("span");a.textContent=n;const b=document.createElement("strong");b.textContent=`${c} مرة`;row.append(a,b);hb.append(row)});
 const moods={};entries.forEach(({item})=>{if(item.mood)moods[item.mood]=(moods[item.mood]||0)+1});
 const top=Object.entries(moods).sort((a,b)=>b[1]-a[1])[0];$("#topMood").textContent=top?`${top[0]} ${moodNames[top[0]]||""}`:"لا توجد تسجيلات";$("#moodCounts").textContent=Object.entries(moods).map(([m,c])=>`${m} ${c}`).join("  •  ")||"سجلي مزاجك اليوم عشان يظهر الملخص.";
 const mh=$("#moodHistory");mh.innerHTML="";
 entries.filter(x=>x.item.mood).sort((a,b)=>b.key.localeCompare(a.key)).forEach(({date,item})=>{const row=document.createElement("div");row.className="mood-entry";const head=document.createElement("div");head.className="mood-entry-head";const dt=document.createElement("strong");dt.textContent=new Intl.DateTimeFormat("ar",{weekday:"short",day:"numeric",month:"short"}).format(date);const mood=document.createElement("span");mood.textContent=`${item.mood} ${moodNames[item.mood]||""}`;head.append(dt,mood);const reason=document.createElement("p");reason.textContent=item.moodReason||"لم يُكتب السبب.";row.append(head,reason);mh.append(row)});
 const rated=entries.filter(x=>x.item.rating);$("#daysRated").textContent=rated.length;$("#averageRating").textContent=rated.length?(rated.reduce((s,x)=>s+Number(x.item.rating),0)/rated.length).toFixed(1):"—";
}
function renderProgress(){
 const d=day(),total=d.tasks.length,done=d.tasks.filter(t=>t.status==="done").length,partial=d.tasks.filter(t=>t.status==="partial").length,p=total?Math.round((done+partial*.5)/total*100):0;
 $("#progressText").textContent=p+"%";$("#progressBar").style.width=p+"%";$("#taskCount").textContent=`${done} مكتملة • ${partial} جزئياً • ${total} مهام`;
 $("#encouragement").textContent=total===0?"ابدئي بمهمة واحدة، والباقي حبة حبة.":p===100?"أحسنتِ! أنجزتِ كل مهامك اليوم 🎉":p>=50?"تقدم جميل، كمّلي بنفس الهدوء.":"كل إنجاز صغير محسوب.";
}
function render(){renderTasks();renderHabits();renderReview();renderProgress();renderStats();save()}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab,.panel").forEach(x=>x.classList.remove("active"));b.classList.add("active");$("#"+b.dataset.tab).classList.add("active");if(b.dataset.tab==="stats")renderStats()});
$("#exportBtn").onclick=()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="my-life-planner-backup.json";a.click();URL.revokeObjectURL(a.href)};
$("#importInput").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const parsed=JSON.parse(await f.text());if(!parsed.days)throw Error();data=normalize(parsed);save();render();alert("تمت استعادة النسخة الاحتياطية.")}catch{alert("الملف غير صالح.")}e.target.value=""};
let deferredPrompt;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("#installBtn").classList.remove("hidden")});$("#installBtn").onclick=async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$("#installBtn").classList.add("hidden")};
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
render();