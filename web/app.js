"use strict";
const $=sel=>document.querySelector(sel);
const app=$("#app"), modal=$("#dialog");
const empty=()=>({topic:0,d:0,goal:10,sets:{},daily:{},stats:topics.map(()=>[0,0]),quizzes:[],active:null,last:null});
let data=initial(),view=data.active?"quiz":"practice",settings={t:-1,d:0,count:10,time:10};
let report=null, toastTimer;
function notify(message,ms=2600){
 const toast=$("#toast");
 toast.textContent=tr(message);toast.classList.add("visible");
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("visible"),ms);
}
function day(offset=0,at=new Date()){
 const now=new Date(at);
 now.setDate(now.getDate()+offset);
 return [now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
}
function streak(){
 let i=data.daily[day()]?0:1,result=0;
 while(data.daily[day(-i)]){result++;i++}
 return result;
}
function record(set,index,date=day()){
 if(QuantState.record(data,set,index,date)&&data.daily[date]===data.goal)notify("Daily goal reached! Great work.");
}
function mark(session,question){
 const now=Date.now();
 if(question)question.at=now;
 session.at=now;
 if(session.limit)data.activeAt=now;
 else data.navAt=now;
}
function ic(name,size=20,cls=""){
 const custom={
  hcf:'<circle cx="8.7" cy="12" r="6.7"/><circle cx="15.3" cy="12" r="6.7"/>',
  streak:'<path stroke="none" fill="#ff742d" d="M13 1C14 7 7 8 7.5 13C6 12.5 5 10 5 9c-5 9 1 14 7 14 5 0 9-3.5 9-8.5C21 9 17 4 13 1Z"/><path stroke="none" fill="#ffbd44" d="M14 11c0 4-6 5-6 8a4 4 0 0 0 8 0c1-3-1-7-2-8Z"/>',
  bolt:'<path fill="currentColor" stroke-width="1" d="M14.7 2 4 14h7l-1.5 8L20 10h-7Z"/>'
 };
 return `<svg class="icon ${cls}" xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${custom[name]||icons[name]}</svg>`;
}
const topicIcon=(i)=>`<span class="tile ${topics[i].color}">${ic(topics[i].icon,21)}</span>`;
const btn=(action,body,cls="btn",extra="")=>`<button type="button" data-action="${action}" class="${cls}" ${extra}>${body}</button>`;
const pct=(n,d)=>d?Math.round(n/d*100)+"%":"—";
const timeText=n=>[Math.floor(n/60),n%60].map(v=>String(v).padStart(2,"0")).join(":");
const getTheme=()=>document.documentElement.dataset.theme==="dark"?"dark":"light";
function renderHead(){
 const dark=getTheme()==="dark",action=dark?"Switch to light theme":"Switch to dark theme",s=streak();
 $("#head").innerHTML=`<div class="brand"><img src="./logo.svg" width="38" height="38" alt="">Quant<span>Kit</span></div>
 <nav aria-label="Main">${[["practice","book-open","Practice"],["quiz","timer","Timed quiz"],["progress","chart-no-axes-column","Progress"]].map(([id,icon,label])=>btn("view",ic(icon)+label,"nav-item "+(view===id?"selected":""),`data-id="${id}" ${view===id?'aria-current="page"':""}`)).join("")}</nav>
 <div class="tools"><span class="streak" title="Days in a row with at least one submitted answer">${ic("streak",22)}${s} day streak</span><span class="vline"></span>${btn("theme",ic(dark?"sun":"moon",21),"icon-btn theme",`title="${action}" aria-label="${action}"`)}${btn("language",language.toUpperCase()+ic("chevron-down",14),"lang-btn",'aria-label="Language"')}${accountButton()}</div>`;
}
function hero(h,sub,actions="",cls=""){
 return `<section class="hero ${cls}"><div><h1>${h}</h1><p>${sub}</p>${actions}</div><img src="./calc.svg" width="450" height="232" alt="" class="calc"></section>`;
}
function topicsMenu(){
 return `<div class="topic-list">${topics.map((t,i)=>btn("topic",topicIcon(i)+t.name+(i===data.topic?ic("chevron-right",18,"end"):""),"topic "+(i===data.topic?"active":""),`data-id="${i}" aria-pressed="${data.topic===i}"`)).join("")}</div>`
}
function goal(){
 const done=data.daily[day()]||0,reach=done>=data.goal;
 return `<section class="card goal"><div class="ring ${reach?"done":""}" style="--complete:${Math.min(done/data.goal*100,100)}%"><div>${ic(reach?"check":"bolt",26)}</div></div><div><h3>Daily goal</h3><p><strong>${done}</strong> / ${data.goal} questions</p></div>${btn("edit-goal",ic("pencil",16),"icon-btn edit",'aria-label="Edit daily goal" title="Edit daily goal"')}</section>`;
}
let useBook=false,bookLevel=-1;
try{useBook=localStorage.getItem("quantkit.source")==="book"}catch{}
if(useBook)settings.d=-1;
function sourcePicker(){
 const label=loc("Generated","स्वचालित","தானியங்கி","స్వయంచాలకం");
 return `<div class="source-picker"><div class="segments-control" role="group" aria-label="Question source">
 ${[label,"R.S. Aggarwal"].map((name,i)=>btn("source",name,Number(useBook)===i?"on":"",`data-id="${i}" aria-pressed="${Number(useBook)===i}"`)).join("")}</div>
 ${useBook?'<small>Quantitative Aptitude · Adapted examples · English</small>':""}</div>`;
}
function referenceLine(q){
 return q.page?`<small class="book-ref" lang="en">R.S. Aggarwal · p. ${q.page-9} · PDF ${q.page} · Ex. ${q.example}</small>`:"";
}
const setKey=()=>useBook?"book"+data.topic+"-"+(bookLevel+1):practiceKey();
function newPractice(fresh=false){
 return QuantState.prepare(useBook?{index:0,qs:bookPool(data.topic,bookLevel),d:bookLevel,t:data.topic}:{index:0,qs:practiceSet(data.topic,data.d,10,fresh)});
}
function getSet(){
 const key=setKey();
 if(!data.sets[key]){
   const fresh=Object.keys(data.sets).length===0;
   data.sets[key]=newPractice(fresh);
   save();
 }
 return data.sets[key];
}
function practice(){
 const t=topics[data.topic],s=getSet();
 return `<div class="workspace">
 <aside><section class="card topics"><h2>Topics</h2>${topicsMenu()}</section>${goal()}</aside>
 <div class="room">
 ${hero('<span class="desktop-title">'+t.name+'</span>'+btn("topics",t.name+ic("chevron-down",20),"mobile-topics",'aria-label="All topics, current topic '+t.name+'" aria-haspopup="dialog"'),t.subtitle,`<div class="resources">${btn("formula",ic("book-open",18)+"Formulas","btn resource") }${btn("examples",ic("lightbulb",18)+"Worked examples","btn resource")}</div>`)}

 ${sourcePicker()}
 ${s.finished?summary(s,false):questionCard(s,false)}
 </div></div>`;
}
function difficulty(d){
 const choices=useBook?[...levels,"Mixed"]:levels;
 if(useBook)d=bookLevel===-1?3:bookLevel;
 return `<div class="difficulty"><span class="signal level-${d===3?1:d}"><i></i><i></i><i></i></span>${choices[d]}${ic("chevron-down",16)}
 <select aria-label="Difficulty" id="difficulty">${choices.map((x,i)=>`<option value="${i}" ${d===i?"selected":""}>${x}</option>`).join("")}</select></div>`;
}
function steps(q){
 return `<ol class="steps" ${q.page?'lang="en"':""}>${q.steps.map(x=>`<li>${x}</li>`).join("")}</ol>`;
}
function questionCard(s,quiz){
 const {index:i,qs}=s,q=qs[i],finished=q.graded||q.revealed,answered=q.picked!=null,correct=q.value===q.picked,last=i===qs.length-1;
 const reveal=!!q.shown;
 const progress=`<div class="qnumber"><span>Question ${i+1} <span>of ${qs.length}</span></span>
 <div class="segments" aria-hidden="true">${qs.map((x,j)=>`<i class="${j===i?"current":quiz?x.picked!=null?"visited":"":x.graded?x.value===x.picked?"right":"missed":x.revealed||x.skipped?"passed":""}"></i>`).join("")}</div></div>`;
 const options=q.options.map((x,j)=>{
   const selected=x===q.picked, status=finished?x===q.value?"green":selected&&q.graded?"red":"":selected?"chosen":"";
   return btn("option",`<span class="letter">${String.fromCharCode(65+j)}</span><span>${format(q,x)}</span>${status==="green"?ic("circle-check",21,"end"):status==="red"?ic("circle-x",21,"end"):""}`,"option "+status,`data-id="${j}" aria-pressed="${selected}" ${finished?"disabled":""}`);
 }).join("");
 const feedback=!finished?"":`<div class="feedback ${q.graded?correct?"correct":"wrong":"viewed"}" role="status">${ic(!q.graded?"book-open":correct?"circle-check":"circle-x",21)}<div>${q.graded?correct?"Correct!":`The correct answer is ${format(q,q.value)}.`:"Solution revealed · Unscored"}</div></div>`;
 let actions;
 if(quiz){
  actions=`${btn("prev","Previous","btn secondary",i===0?"disabled":"")}${answered?btn("clear","Clear<span> answer</span>","link clear",'aria-label="Clear answer"'):""}<div class="spacer"></div>${btn(last?"finish":"advance",last?"Finish quiz":answered?"Next question":"Skip question","btn primary")}`;
 }else{
  const solution=btn("reveal",ic("book-open-text",19)+(reveal?"Hide solution":"Show solution"),"link solution-link",`aria-expanded="${reveal}"`);
  actions=`${solution}<div class="spacer"></div>${finished?btn("advance",last?"View results":"Next question","btn primary"):btn("skip","Skip","link skip")+btn("submit","Submit answer","btn primary")}`;
 }
 return `<section class="card question ${quiz?"timed":""}">
 <div class="qtop">${progress}${quiz?`<span class="timer" role="timer">${ic("timer",20)}<span id="timer">${timeText(remaining())}</span></span>`:difficulty(q.d)}</div>
 ${quiz?`<div class="quiz-meta">${topics[q.t].name} · ${levels[q.d]}</div>`:""}
 ${referenceLine(q)}
 <h2 ${q.page?'lang="en"':""} id="problem" tabindex="-1">${q.text}</h2>
 <div class="options" role="group" aria-labelledby="problem">${options}</div>
 ${feedback}
 <div class="actions">${actions}</div>
 ${reveal?`<div class="solution" id="solution"><h3>Step-by-step solution</h3>${steps(q)}<div class="answer">Answer · ${format(q,q.value)}</div></div>`:""}
 </section>`;
}
function openModal(title,content){
 modal.innerHTML=`<div class="modal-header"><h2 id="dialog-title">${title}</h2>${btn("close",ic("x",21),"icon-btn",'aria-label="Close"')}</div><div class="modal-content">${content}</div>`;
 translate(modal);
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;document.body.classList.add("locked");
}
modal.addEventListener("close",()=>document.body.classList.remove("locked"));
modal.addEventListener("click",e=>{
 const b=modal.getBoundingClientRect();
 if(e.target===modal&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))modal.close();
});
function formula(){
 if(language!=="en")return reference(false);
 const t=topics[data.topic];
 openModal(t.name+" formulas",`<p>${t.meaning}</p>${t.formulas.map(([title,eq,tip])=>`<div class="rule"><h3>${title}</h3><div class="equation">${eq}</div><p>${tip}</p></div>`).join("")}<div class="modal-bottom">${btn("examples",ic("lightbulb",18)+"Worked examples","btn secondary")}</div>`);
}
const samples=[
 [
  ["What is the HCF of 12 and 18?","List the factors of 12 → 1, 2, 3, 4, 6, 12.","List the factors of 18 → 1, 2, 3, 6, 9, 18.","The shared factors are 1, 2, 3 and 6. The greatest is 6."],
  ["Pack 30 apples and 45 oranges into the maximum number of identical baskets. Use all the fruit. How many baskets can you make?","The number of baskets must divide both 30 and 45 exactly. Look for their HCF.","30 = 2 × 3 × 5 and 45 = 3 × 3 × 5. Both contain 3 × 5 = 15.","You can make 15 baskets, each with 2 apples and 3 oranges."]
 ],[
  ["What is the LCM of 4 and 6?","Multiples of 4 → 4, 8, 12, 16, 20, 24…","Multiples of 6 → 6, 12, 18, 24…","The first positive multiple on both lists is 12."],
  ["Buses leave every 12 and 18 minutes. Both leave at 9 am. When do they leave together again?","Find the LCM of the two intervals. 12 = 2 × 2 × 3 and 18 = 2 × 3 × 3.","Keep the most copies of each prime. 2 × 2 × 3 × 3 = 36 minutes.","Add 36 minutes to 9 am. The next departure together is 9:36 am."]
 ],[
  ["What is 15% of 200?","15% means 15 out of 100.","Multiply 200 by 15/100. That gives 3,000 ÷ 100 = 30."],
  ["A shirt costs ₹640 after a 20% discount. Find the original price.","The discounted price is 100% − 20% = 80% of the original.","80% is ₹640, so 1% is ₹640 ÷ 80 = ₹8.","Multiply by 100 to find the original price of ₹800."]
 ],[
  ["Simplify 12 ∶ 18.","The largest factor shared by 12 and 18 is 6.","Divide each number by 6. The simplified ratio is 2 ∶ 3."],
  ["Two friends share ₹650 in the ratio 5 ∶ 8. Find both shares.","Total parts = 5 + 8 = 13.","One part = ₹650 ÷ 13 = ₹50.","The shares are 5 × ₹50 = ₹250 and 8 × ₹50 = ₹400."]
 ],[
  ["Find the average of 6, 10 and 14.","Add the numbers. 6 + 10 + 14 = 30.","There are three numbers. The average is 30 ÷ 3 = 10."],
  ["Four scores average 18. Three scores are 12, 16 and 20. Find the fourth.","The total is 4 × 18 = 72.","The known scores add up to 12 + 16 + 20 = 48.","Subtract to find the missing score. 72 − 48 = 24."]
 ],[
  ["A worker paints a room in 8 hours. How much is painted in 3 hours?","Each hour, the worker paints 1/8 of the room.","In 3 hours, the worker paints 3 × 1/8 = 3/8 of the room."],
  ["A takes 6 days to do a job. B takes 12 days. How many days do they need together?","Imagine the job has 12 equal parts. A does 12 ÷ 6 = 2 parts each day.","B does 12 ÷ 12 = 1 part per day. Together they do 3 parts per day.","They finish in 12 ÷ 3 = 4 days."]
 ],[
  ["How far does a bus travel at 60 km/h in 90 minutes?","Convert 90 minutes to hours. 90 ÷ 60 = 1.5 hours.","Distance = speed × time = 60 × 1.5 = 90 km."],
  ["A 150 m train passes a pole in 10 seconds. Find its speed in km/h.","The train covers its full length as it passes the pole.","Speed = 150 ÷ 10 = 15 m/s.","Multiply by 18/5 to convert to km/h. 15 × 18 ÷ 5 = 54 km/h."]
 ]
];
function examples(){
 if(language!=="en")return reference(true);
 openModal(topics[data.topic].name+" examples",samples[data.topic].map(([text,...lines],i)=>`<div class="example"><div class="eyebrow">Example ${i+1}</div><h3>${text}</h3>${steps({steps:lines})}</div>`).join("")+`<div class="modal-bottom">${btn("formula",ic("book-open",18)+"Formulas","btn secondary")}</div>`);
}

function remaining(){
 return data.active?Math.max(0,Math.ceil((data.active.deadline-Date.now())/1000)):0;
}
function quizView(){
 if(report)return summary(report,true);
 if(data.active){
  const s=data.active;
  return `<div class="narrow"><div class="page-title row"><h1>Timed quiz</h1>${btn("finish","Finish early","link")}</div>
  ${questionCard(s,true)}
  <section class="card navigator"><h3>${s.qs.filter(q=>q.picked!=null).length} of ${s.qs.length} answered</h3><div class="numbers">${s.qs.map((q,i)=>btn("jump",i+1,"num "+(s.index===i?"current":q.picked!=null?"picked":""),`data-id="${i}" aria-label="Question ${i+1}, ${q.picked==null?"unanswered":"answered"}"`)).join("")}</div></section></div>`;
 }
 const counts=useBook?bookCounts(settings.t,settings.d):[5,10,15,20];
 if(!counts.includes(settings.count))settings.count=counts.at(-1);
 const row=(key,label,opts)=>`<div class="field"><h3>${label}</h3><div class="segments-control">${opts.map(([v,title])=>btn("setting",title,settings[key]===v?"on":"",`data-key="${key}" data-id="${v}" aria-pressed="${settings[key]===v}"`)).join("")}</div></div>`;
 return `<div class="narrow setup">${hero("Timed quiz","Test yourself against the clock.")}
 <section class="card form">
 ${sourcePicker()}
 <div class="field"><label for="quiz-topic">Topic</label><div class="select-wrap"><select id="quiz-topic">${["All topics",...topics.map(x=>x.name)].map((t,i)=>`<option value="${i-1}" ${i-1===settings.t?"selected":""}>${t}</option>`).join("")}</select>${ic("chevron-down",18)}</div></div>
 ${row("d","Difficulty",[...levels.map((x,i)=>[i,x]),[-1,"Mixed"]])}
 ${row("count","Questions",counts.map(n=>[n,n]))}
 ${row("time","Time limit",[1,5,10,15,20].map(n=>[n,n+" min"]))}
 <p>Your answers are saved as you go. The quiz submits automatically when the timer runs out. You can review all solutions at the end.</p>
 <div class="actions"><span class="muted">${Math.round(settings.time*60/settings.count)} sec per question</span><div class="spacer"></div>${btn("start",ic("timer",19)+"Start quiz","btn primary")}</div>
 </section></div>`;
}
function finishQuiz(auto=false){
 const s=data.active;
 if(!s)return;
 modal.close();
 const finishTime=auto?new Date(s.deadline):new Date();
 s.qs.forEach((q,i)=>record(s,i,day(0,finishTime)));
 mark(s);
 s.auto=auto;s.duration=Math.max(0,s.limit-remaining());s.date=finishTime.toISOString();
 data.active=null;data.last=s;report=s;
 data.quizzes.unshift({id:s.id,date:s.date,n:s.qs.length,correct:s.qs.filter(q=>q.picked===q.value).length,level:s.d,topic:s.t,duration:s.duration});
 data.quizzes=data.quizzes.slice(0,100);
 save();render(true);
}
function summary(s,quiz){
 const graded=q=>quiz?q.picked!=null:q.graded;
 const correct=s.qs.filter(q=>graded(q)&&q.value===q.picked).length;
 const attempted=s.qs.filter(graded).length,n=s.qs.length;
 const lines=s.qs.map((q,i)=>{
   const result=!graded(q)?"neutral":q.picked===q.value?"ok":"err";
   return `<details><summary><span class="result ${result}">${ic(result==="neutral"?"minus":result==="ok"?"check":"x",17)}</span><span ${q.page?'lang="en"':""}>${referenceLine(q)}${i+1}. ${q.text}</span>${ic("chevron-down",18,"end")}</summary>
    <div class="review-content"><p>${graded(q)?"Your answer · "+format(q,q.picked):q.revealed?"Solution viewed · Unscored":"Unanswered"}</p>
    <div class="answer">Correct answer · ${format(q,q.value)}</div>${steps(q)}</div></details>`;
 }).join("");
 return `<div class="${quiz?"narrow":""}"><section class="card summary">
  <span class="badge">${ic("trophy",27)}</span>
  <h2>${quiz?s.auto?"Time’s up":"Quiz complete":"Practice complete"}</h2>
  <p>${s.t===-1?"All topics":topics[s.t??data.topic].name} · ${levels[s.d??data.d]||"Mixed"}${quiz?" · "+timeText(s.duration):""}</p>
  <div class="scoreboard">${[[correct+"/"+n,"Correct"],[n-attempted,"Unscored"],[pct(correct,attempted),"Accuracy"]].map(([metric,title])=>`<div><b>${metric}</b><span>${title}</span></div>`).join("")}</div>
  ${attempted<n?'<p class="accuracy-note">'+(attempted?"Accuracy is based on "+attempted+" submitted answer"+(attempted===1?"":"s")+".":"Submit an answer to see your accuracy.")+"</p>":""}
  <div class="summary-actions">${btn(quiz?"new-quiz":"restart",quiz?"New quiz":s.qs[0].page?"Repeat examples":"New practice set","btn primary") }${btn("view","View progress","btn secondary",'data-id="progress"')}</div>
 </section><section class="card review"><h2>Review answers</h2><p>Open any question to see the solution.</p>${lines}</section></div>`;
}
function progressView(){
 const [all,right]=data.stats.reduce(([a,b],[n,c])=>[a+n,b+c],[0,0]);
 const days=seq(7,-6).map(off=>{const dt=new Date();dt.setDate(dt.getDate()+off);return {name:dt.toLocaleDateString(language,{weekday:"short"}),n:data.daily[day(off)]||0}});
 const max=Math.max(data.goal,...days.map(x=>x.n));
 return `<div class="progress-page"><div class="page-title progress-top"><div><h1>Your progress</h1><p>Accuracy counts submitted answers only.</p></div><div class="sync-controls">${btn("account",'<span class="sync-glyph">'+ic(syncIcon(),21)+'</span><span class="sync-text">'+syncLabel[phase]+'</span>',"link sync-link")}${installed?"":btn("install",ic("download",18)+"Install app","btn secondary")}</div></div>
 <div class="metrics">${[[all,"Answered","circle-check","blue"],[pct(right,all),"Accuracy","target","teal"],[right,"Correct","check","purple"]].map(([n,name,icon,color])=>`<div class="card metric"><span class="tile ${color}">${ic(icon,23)}</span><div><strong>${n}</strong><span>${name}</span></div></div>`).join("")}${goal()}</div>
 <div class="progress-grid"><section class="card breakdown"><h2>Topic accuracy</h2>${topics.map((t,i)=>{
 const [n,c]=data.stats[i];
 return btn("topic",topicIcon(i)+`<span class="subject">${t.name}<small>${n?c+" of "+n+" correct":"No answers yet"}</small></span><span class="bar"><i style="width:${n?c/n*100:0}%"></i></span><b>${pct(c,n)}</b>${ic("chevron-right",17)}`,"statrow",`data-id="${i}"`);
 }).join("")}</section>
 <div><section class="card activity"><h2>Last 7 days</h2><p>Questions answered each day</p><div class="chart">${days.map(({name,n})=>`<div><b>${n}</b><div class="track"><div style="height:${n/max*100}%"></div></div><span>${name}</span></div>`).join("")}</div></section>
 <section class="card history"><h2>Timed quizzes</h2>${data.quizzes.length?`<div class="history-list">${data.quizzes.map(x=>`<div class="row"><div><b>${x.topic===-1?"All topics":topics[x.topic].name} · ${levels[x.level]||"Mixed"}</b><small>${new Date(x.date).toLocaleDateString(language,{month:"short",day:"numeric",year:"numeric"})} · ${timeText(x.duration)}</small></div><strong>${x.correct}/${x.n}</strong></div>`).join("")}</div>${btn("last","Review latest quiz","link")}`:`<p>Take your first quiz to see your scores here.</p>${btn("view","Set up a quiz","btn secondary",'data-id="quiz"')}`}</section></div>
 </div></div>`;
}
function render(top=false){
 renderHead();
 app.innerHTML=view==="practice"?practice():view==="progress"?progressView():quizView();
 translate($("#head"));translate(app);
 if(top)window.scrollTo(0,0);
 document.title=({practice:"Practice",progress:"Progress",quiz:"Timed quiz"})[view]+" · QuantKit";
}
function persist(top=false){save();render(top)}
function navigate(v){
 if(data.active&&v!=="quiz"){
  openModal("Quiz in progress",`<p>Finish this quiz to leave the timer and review your answers. Unanswered questions will be unscored.</p><div class="modal-bottom">${btn("close","Keep going","btn secondary") }${btn("confirm","Finish quiz","btn primary")}</div>`);
  return;
 }
 report=null;view=v;render(true);
}
function submit(){
 if(view!=="practice")return;
 const s=getSet(),q=s.qs[s.index];
 if(s.finished||q.graded||q.revealed)return;
 if(q.picked==null){notify("Choose an answer first.");return}
 q.graded=true;mark(s,q);record(s,s.index);persist();
}
function reveal(){
 const s=getSet(),q=s.qs[s.index];
 if(!q.graded&&!q.revealed){q.picked=null;q.revealed=true}
 q.shown=!q.shown;mark(s,q);
 persist();
 if(q.shown)$("#solution")?.scrollIntoView({block:"nearest",behavior:"smooth"});
}
function selectChoice(id){
 const s=view==="practice"?getSet():data.active;
 if(!s||s.finished)return;
 const q=s.qs[s.index];
 if(q.graded||q.revealed||id>=q.options.length)return;
 q.picked=q.options[id];mark(s,q);save();
 document.querySelectorAll(".option").forEach((b,i)=>{
  b.setAttribute("aria-pressed",String(i===id));b.classList.toggle("chosen",i===id);
 });
 if(data.active){render();$(".option.chosen")?.focus({preventScroll:true})}
}
function advance(skip=false){
 const s=data.active||getSet(),q=s.qs[s.index];
 if(!data.active&&skip){q.skipped=true;q.picked=null}
 mark(s,skip?q:null);
 if(s.index<s.qs.length-1)s.index++;
 else if(!data.active)s.finished=true;
 persist(true);
}
function changeTopic(id){
 modal.close();data.topic=id;data.navAt=Date.now();view="practice";report=null;persist(true);
}
function chooseGoal(){
 openModal("Daily goal",`<p>How many questions would you like to answer each day? Both practice and timed quizzes count.</p>
 <form id="goal-form"><label for="goal-value">Questions per day</label><input type="number" inputmode="numeric" required min="1" max="500" value="${data.goal}" id="goal-value"><div class="modal-bottom">${btn("close","Cancel","btn secondary")}<button class="btn primary">Save goal</button></div></form>`);
}
document.addEventListener("submit",e=>{
 if(e.target.id!=="goal-form")return;
 e.preventDefault();data.goal=Number($("#goal-value").value);data.goalAt=Date.now();modal.close();persist();
});
function confirmFinish(){
 const n=data.active.qs.filter(q=>q.picked==null).length;
 openModal("Finish quiz?",`<p>${n?`${n} question${n>1?"s are":" is"} still unanswered. Only answered questions count towards your accuracy.`:"All questions answered. Submit your quiz to review the solutions."}</p><div class="modal-bottom">${btn("close","Keep going","btn secondary") }${btn("confirm","Finish quiz","btn primary")}</div>`);
}
function startQuiz(){
 const {t,d,count,time}=settings;
 data.active=QuantState.prepare({qs:useBook?shuffled(bookPool(t,d)).slice(0,count):practiceSet(t,d,count),index:0,t,d,limit:time*60,deadline:Date.now()+time*60000});mark(data.active);
 persist(true);
}
const handlers={
 source:b=>{
  const next=b.dataset.id==="1";
  if(next===useBook)return;
  useBook=next;
  try{localStorage.setItem("quantkit.source",useBook?"book":"generated")}catch{}
  settings.d=useBook?-1:data.d;render();
 },
 language:languagePanel,chooseLang:chooseLanguage,locate:locateLanguage,google:googleLogin,
 "account":accountPanel,"refresh":()=>sync(true),"install":showInstall,"install-native":installNative,"logout":logout,
 "theme":()=>{
  const theme=getTheme()==="light"?"dark":"light";
  document.documentElement.dataset.theme=theme;
  try{localStorage.setItem("quantkit.theme",theme)}catch{}
  renderHead();translate($("#head"));
 },
 "view":b=>navigate(b.dataset.id),
 "topics":()=>openModal("Choose a topic",topicsMenu()),
 "topic":b=>changeTopic(+b.dataset.id),
 "option":b=>selectChoice(+b.dataset.id),
 "formula":formula,"examples":examples,"close":()=>modal.close(),"edit-goal":chooseGoal,
 "submit":submit,"reveal":reveal,"advance":()=>advance(),"skip":()=>advance(true),
 "restart":()=>{data.sets[setKey()]=newPractice();data.navAt=Date.now();persist(true)},
 "setting":b=>{settings[b.dataset.key]=+b.dataset.id;render()},
 "start":startQuiz,"finish":confirmFinish,"confirm":()=>finishQuiz(),
 "clear":()=>{const s=data.active;s.qs[s.index].picked=null;mark(s,s.qs[s.index]);persist()},
 "prev":()=>{data.active.index--;mark(data.active);persist(true)},
 "jump":b=>{data.active.index=+b.dataset.id;mark(data.active);persist(true)},
 "new-quiz":()=>navigate("quiz"),
 "last":()=>{report=data.last;view="quiz";render(true)}
};
document.addEventListener("click",e=>{
 const b=e.target.closest("button[data-action]");if(!b||b.disabled)return;
 if(data.active&&remaining()===0){finishQuiz(true);return}
 handlers[b.dataset.action](b);
});
document.addEventListener("change",e=>{
 if(e.target.id==="difficulty"){if(useBook){bookLevel=e.target.value==="3"?-1:+e.target.value;render();return}data.d=+e.target.value;data.navAt=Date.now();persist()}
 if(e.target.id==="quiz-topic"){settings.t=+e.target.value;if(useBook)render()}
});
document.addEventListener("keydown",e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||modal.open||e.target.matches("input,select")||!$(".option"))return;
 if(data.active&&!remaining()){finishQuiz(true);return}
 const id="abcd".indexOf(e.key.toLowerCase());
 if(id>=0||/^[1-4]$/.test(e.key)){selectChoice(id<0?+e.key-1:id);return}
 if(e.key==="Enter"&&!e.target.closest("button")&&view==="practice")submit();
});
let today=day();
function tick(){
 if(data.active){
  if(remaining()<=0){finishQuiz(true);return}
  const timer=$("#timer");
  if(timer){timer.textContent=timeText(remaining());timer.parentElement.classList.toggle("urgent",remaining()<=15)}
 }
 if(today!==day()){today=day();render()}
}
launch();
