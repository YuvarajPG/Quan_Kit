// Production identity comes exclusively from the private Sites gateway.
const response=(body,status=200,type="application/json; charset=utf-8")=>
 new Response(body,{status,headers:{"content-type":type,"cache-control":"private, no-store","x-content-type-options":"nosniff"}});
const json=(value,status)=>response(JSON.stringify(value),status);
const error=(code,status)=>json({error:code},status);
async function scope(id){
 const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("quantkit:"+id));
 return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");
}
function valid(doc){
 const obj=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
 const i=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
 const counters=v=>Array.isArray(v)&&v.length===7&&v.every(pair=>Array.isArray(pair)&&pair.length===2&&i(pair[0],1e8)&&i(pair[1],pair[0]));
 const days=v=>obj(v)&&Object.entries(v).every(([k,n])=>/^\d{4}-\d\d-\d\d$/.test(k)&&i(n,1e8));
 const session=v=>obj(v)&&Array.isArray(v.qs)&&v.qs.length>0&&v.qs.length<=20&&i(v.index,v.qs.length-1)&&v.qs.every(q=>
   i(q.t,6)&&i(q.d,2)&&typeof q.text==="string"&&i(q.value,1e8)&&typeof q.unit==="string"&&
   Array.isArray(q.options)&&q.options.length===4&&q.options.every(x=>i(x,1e8))&&q.options.includes(q.value)&&
   (q.picked==null||q.options.includes(q.picked))&&Array.isArray(q.steps)&&q.steps.every(s=>typeof s==="string"));
 return obj(doc)&&doc.v===2&&i(doc.topic,6)&&i(doc.d,2)&&i(doc.goal,500)&&doc.goal>0&&
   counters(doc.stats)&&days(doc.daily)&&obj(doc.seed)&&Object.values(doc.seed).every(v=>days(v.daily)&&counters(v.stats))&&
   obj(doc.events)&&Object.values(doc.events).every(v=>Array.isArray(v)&&v.length===3&&/^\d{4}-\d\d-\d\d$/.test(v[0])&&i(v[1],6)&&i(v[2],1))&&
   obj(doc.sets)&&Object.entries(doc.sets).every(([k,v])=>/^(?:(?:hi|ta|te)?[0-6]-[0-2]|book[0-6]-[0-3])$/.test(k)&&session(v))&&
   (!doc.active||session(doc.active))&&(!doc.last||session(doc.last))&&Array.isArray(doc.quizzes)&&doc.quizzes.length<=100;
}
export async function progress(request,db,key){
 if(request.headers.get("x-quantkit-account")!==key)return error("account_changed",401);
 const method=request.method;
 if(!db)return error("storage",503);
 if(method==="GET"){
   const rev=Number(new URL(request.url).searchParams.get("revision")||-1);
   const row=await db.prepare("SELECT revision, CASE WHEN revision=? THEN NULL ELSE state END AS state FROM quantkit_progress WHERE account=?").bind(rev,key).first();
   if(!row)return json({revision:0,state:null});
   if(row.revision===rev)return response(null,204);
   return json({revision:row.revision,state:JSON.parse(row.state)});
 }
 if(method!=="PUT")return error("method",405);
 const source=request.headers.get("sec-fetch-site");
 if((source&&source!=="same-origin")||!request.headers.get("content-type")?.startsWith("application/json"))return error("request",403);
 if(Number(request.headers.get("content-length"))>1550000)return error("too_large",413);
 let body;
 try{body=await request.json()}catch{return error("body",400)}
 if(!body||!Number.isSafeInteger(body.revision)||body.revision<0)return error("revision",400);
 const state=JSON.stringify(body.state);
 // Progress has no user HTML. Reject markup and prototype keys in persisted data.
 if(!state||state.length>1500000||/[<>&]|"(__proto__|constructor|prototype)"\s*:/.test(state)||!valid(body.state))return error("invalid_progress",422);
 const result=body.revision===0?
   await db.prepare("INSERT INTO quantkit_progress(account, revision, state) VALUES (?,1,?) ON CONFLICT(account) DO NOTHING").bind(key,state).run():
   await db.prepare("UPDATE quantkit_progress SET state=?, revision=revision+1 WHERE account=? AND revision=?").bind(state,key,body.revision).run();
 if(!result.meta.changes)return error("revision_conflict",409);
 return json({revision:body.revision+1});
}
export async function serve(request,env,assets){
 const path=new URL(request.url).pathname;
 const uid=request.headers.get("oai-authenticated-user-id"),email=request.headers.get("oai-authenticated-user-email");
 if(!uid||!email)return error("sign_in",401);
 if(path==="/connect-vercel"){
  const challenge=new URL(request.url).searchParams.get("challenge");
  if(!env.QUANTKIT_SESSION_KEY||!/^[0-9a-f]{64}$/.test(challenge))return error("challenge",400);
  const key=await scope(uid);
  try{await cloud(env).prepare("SELECT").bind(-1,key).first()}catch{return error("storage",503)}
  const bytes=s=>new TextEncoder().encode(s);
  const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,"0")).join("");
  const owner=hex(await crypto.subtle.digest("SHA-256",bytes(email.trim().toLowerCase())));
  const payload=btoa(JSON.stringify({key,owner,challenge,exp:Date.now()+90000})).replaceAll("+","-").replaceAll("/","_").replaceAll("=","");
  const secret=await crypto.subtle.importKey("raw",bytes(env.QUANTKIT_SESSION_KEY),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const mac=hex(await crypto.subtle.sign("HMAC",secret,bytes("connect."+payload)));
  return new Response(null,{status:303,headers:{"Cache-Control":"no-store","Location":"https://quantkit-practice.vercel.app/#grant="+payload+"."+mac,"Referrer-Policy":"no-referrer"}});
 }
 if(path==="/api/progress"){
   try{return await progress(request,env.QUANTKIT_DB_KEY?cloud(env):env.DB,await scope(uid))}
   catch{return error("storage",503)}
 }
 if(request.method!=="GET"&&request.method!=="HEAD")return error("method",405);
 const file=assets[path==="/"?"/index.html":path];
 if(!file)return error("missing",404);
 let {content,mime,base64}=file;
 if(path==="/"||path==="/index.html"){
   content=content.replace("{{account}}",await scope(uid)).replace("{{email}}",()=>encodeURIComponent(email));
 }
 if(base64)content=Uint8Array.from(atob(content),ch=>ch.charCodeAt(0));
 return response(request.method==="HEAD"?null:content,200,mime);
}
export function cloud(env){
 async function rpc(account,revision=0,state=null,seed=false){
  const result=await fetch(env.QUANTKIT_DB_URL+"/rest/v1/rpc/quantkit_sync",{
   method:"POST",headers:{apikey:env.QUANTKIT_PUBLISHABLE_KEY,"Content-Type":"application/json"},
   body:JSON.stringify({p_secret:env.QUANTKIT_DB_KEY,p_account:account,p_revision:revision,p_state:state,p_seed:seed})
  });
  if(!result.ok)throw Error("Sync unavailable");
  return result.json();
 }
 return {prepare(sql){return {bind(a,b,c){return {
  async first(){
   let row=await rpc(b);
   if(row.revision===0&&env.DB){
    const old=await env.DB.prepare("SELECT revision,state FROM quantkit_progress WHERE account=?").bind(b).first();
    if(old)row=await rpc(b,old.revision,JSON.parse(old.state),true);
   }
   return row.revision?{revision:row.revision,state:JSON.stringify(row.state)}:null;
  },
  async run(){
   const insert=sql.startsWith("INSERT");
   return {meta:await rpc(insert?a:b,insert?0:c,JSON.parse(insert?b:a))};
  }
 }}}}};
}
