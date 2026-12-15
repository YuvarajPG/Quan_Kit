"use strict";
// Merge by practice/quiz attempt ID. Replaying a write after a dropped connection
// cannot duplicate points, even if both devices finished the same timed quiz.
const QuantState=(()=>{
 const id=()=>crypto.randomUUID().replaceAll("-","").slice(0,20);
 const blank=()=>Array.from({length:7},()=>[0,0]);
 function prepare(s,now=Date.now()){
   if(!s.id)s.id=id();
   if(!s.at)s.at=now;
   return s;
 }
 function migrate(s){
   if(s.v===2)return s;
   const now=Date.now(),old=Object.keys(s.sets).length||s.active||s.last||s.stats.some(x=>x[0]);
   s.seed=old?{[id()]:{daily:{...s.daily},stats:s.stats.map(x=>x.slice())}}:{};
   s.events={};s.v=2;
   s.navAt=old?1:0;s.goalAt=s.goal!==10?1:0;s.activeAt=s.active?now:0;
   for(const session of Object.values(s.sets))prepare(session,1);
   if(s.active)prepare(s.active);
   if(s.last)prepare(s.last,1);
   for(const quiz of s.quizzes)quiz.id??=quiz.date===s.last?.date?s.last.id:id();
   return s;
 }
 function recount(s){
   s.stats=blank();s.daily={};
   for(const record of Object.values(s.seed)){
    record.stats.forEach(([total,right],i)=>{s.stats[i][0]+=total;s.stats[i][1]+=right});
    for(const [date,n] of Object.entries(record.daily))s.daily[date]=(s.daily[date]||0)+n;
   }
   for(const [date,t,ok] of Object.values(s.events)){
    s.stats[t][0]++;s.stats[t][1]+=ok;s.daily[date]=(s.daily[date]||0)+1;
   }
   return s;
 }
 function record(s,set,index,date){
   const q=set.qs[index],key=set.id+"."+index;
   if(q.picked==null||s.events[key])return false;
   const correct=Number(q.picked===q.value);
   s.events[key]=[date,q.t,correct];
   s.stats[q.t][0]++;s.stats[q.t][1]+=correct;
   s.daily[date]=(s.daily[date]||0)+1;
   return true;
 }
 function combine(a,b){
   if(!a||!b)return a||b;
   const [early,late]=a.at>b.at?[b,a]:[a,b];
   if(early.id!==late.id)return late;
   if(early.finished&&!late.finished)return early;
   return {...late,index:late.limit?late.index:Math.max(early.index,late.index),qs:late.qs.map((q,i)=>{
     const previous=early.qs[i];
     if(previous.graded&&!q.graded)return previous;
     if(q.graded&&!previous.graded)return q;
     return (previous.at||0)>(q.at||0)?previous:q;
   })};
 }
 function merge(local,remote){
   const result={...(local.navAt>remote.navAt?local:remote)};
   result.seed={...local.seed,...remote.seed};
   result.events={...local.events,...remote.events};
   const goal=local.goalAt>remote.goalAt?local:remote;
   result.goal=goal.goal;result.goalAt=goal.goalAt;
   result.sets={...remote.sets};
   for(const [key,set] of Object.entries(local.sets))result.sets[key]=combine(set,remote.sets[key]);
   const byId=new Map([...local.quizzes,...remote.quizzes].map(item=>[item.id,item]));
   result.quizzes=[...byId.values()].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,100);
   result.last=[remote.last,local.last].filter(Boolean).sort((a,b)=>b.date.localeCompare(a.date))[0]||null;
   result.activeAt=Math.max(local.activeAt,remote.activeAt);
   result.active=local.active?.id&&local.active.id===remote.active?.id?combine(local.active,remote.active):
      (local.activeAt>remote.activeAt?local.active:remote.active);
   if(result.active&&byId.has(result.active.id))result.active=null;
   return recount(result);
 }
 return {migrate,prepare,merge,record,recount};
})();
if(typeof module!=="undefined")module.exports=QuantState;
