import {cloud,progress} from "../worker/index.mjs";
import {readFileSync} from "node:fs";
import {newNonce,googleAccount,googleSession} from "../lib/google.mjs";
import {cookie,verify} from "../lib/session.mjs";
export default async function handler(req,res){
 res.setHeader("Cache-Control","private, no-store");
 res.setHeader("Referrer-Policy","no-referrer");
 const redirect=href=>{res.setHeader("Location",href);res.statusCode=303;res.end()};
 const html=body=>{res.setHeader("Content-Type","text/html; charset=utf-8");res.end(body)};
 const fail=(status)=>{res.statusCode=status;res.end("Access unavailable")};
 const {op,file}=req.query;
 const enabled=process.env.QUANTKIT_SESSION_KEY;
 if(op==="logout"){
  res.setHeader("Set-Cookie",cookie("qk","",0));return redirect("/");
 }
 if(op==="google"){
  if(!enabled||!process.env.GOOGLE_CLIENT_ID)return fail(503);
  if(req.method==="GET"){
   const nonce=newNonce();
   res.setHeader("Set-Cookie",cookie("nonce",nonce,600));
   res.setHeader("Content-Type","application/json");
   return res.end(JSON.stringify({nonce,client_id:process.env.GOOGLE_CLIENT_ID}));
  }
  if(req.method!=="POST"||req.headers.origin!=="https://"+req.headers.host||!req.headers["content-type"]?.startsWith("application/json"))return fail(403);
  try{
   const acct=await googleAccount(req.body?.credential,req.cookies["__Host-nonce"]);
   if(!acct)return fail(401);
   res.setHeader("Set-Cookie",[googleSession(acct),cookie("nonce","",0)]);
   return res.end("OK");
  }catch{return fail(401)}
 }
 const user=enabled&&verify("session",req.cookies["__Host-qk"]);
 if(op==="asset"){
  if(!["app.js","account.js","icons.js","math.js","state.js","locale.js"].includes(file))return fail(404);
  res.setHeader("Content-Type","text/javascript; charset=utf-8");
  return res.end(readFileSync(process.cwd()+"/web/"+file));
 }
 if(op==="progress"){
  if(!user)return fail(401);
  try{
   const request=new Request("https://quantkit-practice.vercel.app/api/progress?revision="+encodeURIComponent(req.query.revision??""),{method:req.method,headers:req.headers,body:req.method==="PUT"?JSON.stringify(req.body):undefined});
   const result=await progress(request,cloud(process.env),user.key);
   res.statusCode=result.status;
   res.setHeader("Content-Type","application/json");
   return res.end(await result.text());
  }catch{return fail(503)}
 }
 return html(readFileSync(process.cwd()+"/web/index.html","utf8").replace("{{google}}",enabled&&process.env.GOOGLE_CLIENT_ID?"yes":"no").replace("{{account}}",user?.key||"guest").replace("{{email}}",()=>encodeURIComponent(user?(user.email||process.env.QUANTKIT_OWNER):"")));
}
