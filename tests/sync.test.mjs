import {test} from "node:test";
import assert from "node:assert/strict";
import {localDb} from "./db.mjs";
import {readFileSync} from "node:fs";
import State from "../web/state.js";
import math from "../web/math.js";
import worker from "../dist/server/index.js";
const {makeSet}=math;
const blank=()=>({topic:0,d:0,goal:10,sets:{},daily:{},stats:Array.from({length:7},()=>[0,0]),quizzes:[],active:null,last:null});
const account=id=>({"oai-authenticated-user-id":id,"oai-authenticated-user-email":id+"@example.test"});
const session=(t=0,d=0)=>State.prepare({index:0,qs:makeSet(t,d,10,t===0)});
const day="2026-12-15";
function open(db,id){
 const headers=account(id);
 const send=(path,options={})=>worker.fetch(new Request("https://quant.test"+path,{...options,headers:{...headers,...options.headers}}),db);
 return {
  send,
  async client(){
   const html=await (await send("/")).text();
   const key=html.match(/quant-account" content="([a-f0-9]+)"/)[1];
   assert.equal(key.length,64);
   const api=(revision,body,site="same-origin")=>send("/api/progress?revision="+revision,{
     method:body?"PUT":"GET",body:body?JSON.stringify({revision,state:body}):undefined,
     headers:{"content-type":"application/json","x-quantkit-account":key,"sec-fetch-site":site}
   });
   return {key,api};
  }
 };
}
test("cloud data requires an authenticated identity, correct account scope and same-origin write",async()=>{
 const db={DB:localDb()};
 const anon=await worker.fetch(new Request("https://quant.test/api/progress"),db);
 assert.equal(anon.status,401);
 const me=await open(db,"one").client();
 const them=open(db,"two");
 assert.equal((await them.send("/api/progress",{headers:{"x-quantkit-account":me.key}})).status,401);
 const data=State.migrate(blank());
 assert.equal((await me.api(0,data,"cross-site")).status,403);
 data.sets["0-0"]=session();data.sets["0-0"].qs[0].text="<div>Markup</div>";
 assert.equal((await me.api(0,data)).status,422);
});
test("legacy browser history imports, all topics persist and another profile starts empty",async()=>{
 const db={DB:localDb()},phone=await open(db,"learner").client(),web=await open(db,"learner").client();
 const legacy=blank();legacy.stats[0]=[10,7];legacy.daily[day]=10;
 const doc=State.migrate(legacy);
 for(let t=0;t<7;t++)for(let d=0;d<3;d++)doc.sets[t+"-"+d]=session(t,d);
 doc.active={...session(),limit:300,deadline:Date.now()+300000};
 assert.equal((await phone.api(0,doc)).status,200);
 const received=await (await web.api(0)).json();
 assert.deepEqual(received.state,doc);
 assert.equal((await web.api(1)).status,204);
 const other=await open(db,"another").client();
 assert.equal((await (await other.api(0)).json()).state,null);
 const again=State.merge(received.state,State.migrate(doc));
 assert.deepEqual(again.stats[0],[10,7]);assert.equal(again.daily[day],10);
});
test("offline changes, concurrent saves and lost-write retry merge without double counting",async()=>{
 const db={DB:localDb()},a=await open(db,"owner").client(),b=await open(db,"owner").client();
 const phone=State.migrate(blank());
 phone.sets["0-0"]=session();
 assert.equal((await a.api(0,phone)).status,200);
 const web=(await (await b.api(0)).json()).state;
 const set=phone.sets["0-0"];set.qs[0].picked=12;set.qs[0].graded=true;set.at++;set.index++;
 State.record(phone,set,0,day);State.record(phone,set,0,day);
 web.sets["1-0"]=session(1);
 const set2=web.sets["1-0"];set2.qs[0].picked=set2.qs[0].value;State.record(web,set2,0,day);
 web.goal=25;web.goalAt=99;
 assert.equal((await a.api(1,phone)).status,200);
 assert.equal((await b.api(1,web)).status,409);
 const latest=await (await b.api(1)).json(),merged=State.merge(web,latest.state);
 assert.equal((await b.api(2,merged)).status,200);
 assert.equal((await b.api(2,merged)).status,409);
 const retry=State.merge(merged,(await (await a.api(1)).json()).state);
 assert.deepEqual(retry.stats.slice(0,2),[[1,1],[1,1]]);
 assert.equal(retry.daily[day],2);assert.equal(retry.goal,25);assert.equal(retry.sets["0-0"].index,1);
});
test("completed quiz on one device cannot restart or count twice on another",()=>{
 const first=State.migrate(blank());
 first.active={...session(),deadline:Date.now()+300000,limit:300};
 const other=structuredClone(first);
 first.active.qs[0].picked=12;State.record(first,first.active,0,day);
 first.last={...first.active,date:new Date().toISOString()};first.quizzes=[{id:first.active.id,date:first.last.date}];
 first.active=null;first.activeAt=10;other.activeAt=15;
 const result=State.merge(other,first);
 assert.equal(result.active,null);assert.equal(result.daily[day],1);assert.equal(result.quizzes.length,1);
 assert.deepEqual(State.merge(first,result).stats[0],[1,1]);
});
test("installable manifest, launch URL, icons, worker and private page caching",async()=>{
 const user=open({DB:localDb()},"app");
 const manifest=await (await user.send("/manifest.webmanifest")).json();
 assert.equal(manifest.display,"standalone");
 for(const asset of manifest.icons){
   const r=await user.send(asset.src);
   assert.equal(r.headers.get("Content-Type"),"image/png");
   assert.equal(Buffer.from(await r.arrayBuffer()).readUInt32BE(16),parseInt(asset.sizes));
 }
 const page=await user.send(manifest.start_url);
 assert.match(page.headers.get("cache-control"),/no-store/);
 assert.match(await page.text(),/crossorigin="use-credentials"/);
 assert.match((await user.send("/sw.js")).headers.get("Content-Type"),/javascript/);
 assert.doesNotMatch(readFileSync("dist/server/index.js","utf-8"),/demo-device-test/);
});

test("Book practice and generated practice retain distinct synced sets",async()=>{
 const client=await open({DB:localDb()},"reader").client();
 const state=State.migrate(blank());
 state.sets["0-0"]=session();
 state.sets["book0-0"]=State.prepare({index:0,qs:math.bookPool(0)});
 assert.equal((await client.api(0,state)).status,200);
 const saved=(await (await client.api(-1)).json()).state;
 assert.equal(saved.sets["book0-0"].qs[0].page,60);
 assert.equal(saved.sets["0-0"].qs.length,10);
});
test("All 42 adapted examples have verified answers, choices and page references",()=>{
 const common=(...a)=>a.reduce(math.gcd), multiple=(...a)=>a.reduce(math.lcm);
 const expected=[
  common(42,63,140),common(108,288,360),common(513,1134,1215),common(495,900,1665),common(1657-6,2037-5),common(132-62,237-132),
  multiple(87,145),multiple(16,24,36,54),84/3,multiple(6,7,8,9,12)+1,Math.floor(99999/1260)*1260,multiple(20,25,35,40)-6,
  200/50,6300/9,1340700/109,576*17/18,1660*5/2,7231800/17/12,
  7*22.5/17.5,9*12/4,1600/25,22/2,10/2,56*9/8,
  (354+281+623+518+447+702+876)/7,360-30-72-53-68-87,(8280-5*1227)/13,46*50,6*(5*32+80)/5,7*(42+35)-13*40,
  1/(1/15-1/20),18*3/2,4*(1+2+3),1/(1/80+(7/8)/42),2+0.9/(1/10+1/20),(1-23/40)/(1/45+1/40),
  82600/4,750/150*3.6,1.4/(2/3/4+1/3/5),1/(1/3/20+1/4/30+5/12/50),50,70/(60/3-60/4)
 ];
 const all=math.bookPool();
 assert.equal(new Set(all.map(q=>q.page+"-"+q.example)).size,42);
 assert.equal(all.length,42);
 all.forEach((q,i)=>{
  assert.ok(Math.abs(q.value-expected[i])<1e-7,q.text);
  assert.ok(q.options.includes(q.value)&&new Set(q.options).size===4&&q.steps.length>=2);
 });
 for(let t=-1;t<7;t++)for(let d=-1;d<3;d++){
  const pool=math.bookPool(t,d);
  assert.equal(pool.length,(t<0?7:1)*(d<0?6:2));
  assert.ok(math.bookCounts(t,d).every(n=>n<=pool.length&&n<=20));
 }
});
