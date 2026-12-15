import {cloud,progress} from "../worker/index.mjs";
import {readFileSync} from "node:fs";
import {login} from "../lib/login.mjs";
import {begin,cookie,identity,session,site,verify} from "../lib/session.mjs";
export default async function handler(req,res){
 res.setHeader("Cache-Control","private, no-store");
 res.setHeader("Referrer-Policy","no-referrer");
 const redirect=href=>{res.setHeader("Location",href);res.statusCode=303;res.end()};
 const html=body=>{res.setHeader("Content-Type","text/html; charset=utf-8");res.end(body)};
 const fail=(status)=>{res.statusCode=status;res.end("Access unavailable")};
 if(!process.env.QUANTKIT_OWNER||!process.env.QUANTKIT_SESSION_KEY)return fail(503);
 const {op,file}=req.query;
 if(op==="login"){
  if(req.headers.host!=="quantkit-practice.vercel.app")return redirect("https://quantkit-practice.vercel.app/signin-with-chatgpt");
  const auth=begin();res.setHeader("Set-Cookie",auth.cookie);return redirect(auth.url);
 }
 if(op==="logout"){
  res.setHeader("Set-Cookie",cookie("qk","",0));return redirect(site+"/signout-with-chatgpt?return_to=%2F");
 }
 if(op==="finish"){
  if(req.method!=="POST"||req.headers.origin!=="https://"+req.headers.host||!req.headers["content-type"]?.startsWith("application/json"))return fail(403);
  const key=identity(req.body?.grant,req.cookies["__Host-qk-state"]);
  if(!key)return fail(401);
  res.setHeader("Set-Cookie",[cookie("qk",session(key),604800),cookie("qk-state","",0)]);
  return res.end("OK");
 }
 const user=verify("session",req.cookies["__Host-qk"]);
 if(!user)return op?fail(401):html(login());
 if(op==="asset"){
  if(!["app.js","account.js","icons.js","math.js","state.js"].includes(file))return fail(404);
  res.setHeader("Content-Type","text/javascript; charset=utf-8");
  return res.end(readFileSync(process.cwd()+"/web/"+file));
 }
 if(op==="progress"){
  try{
   const request=new Request("https://quantkit-practice.vercel.app/api/progress?revision="+encodeURIComponent(req.query.revision??""),{method:req.method,headers:req.headers,body:req.method==="PUT"?JSON.stringify(req.body):undefined});
   const result=await progress(request,cloud(process.env),user.key);
   res.statusCode=result.status;
   res.setHeader("Content-Type","application/json");
   return res.end(await result.text());
  }catch{return fail(503)}
 }
 return html(readFileSync(process.cwd()+"/web/index.html","utf8").replace("{{account}}",user.key).replace("{{email}}",()=>encodeURIComponent(process.env.QUANTKIT_OWNER)));
}
