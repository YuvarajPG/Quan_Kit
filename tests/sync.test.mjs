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
