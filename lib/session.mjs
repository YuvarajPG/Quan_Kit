import {createHmac,createHash,timingSafeEqual,randomBytes} from "node:crypto";
export const site="https://quantkit-practice.glossyokapi2048.chatgpt.site";
export const sha=s=>createHash("sha256").update(s).digest("hex");
export const signature=(purpose,input)=>createHmac("sha256",process.env.QUANTKIT_SESSION_KEY).update(purpose+"."+input).digest("hex");
export function verify(purpose,token){
 const [payload,mac,extra]=String(token||"").split(".");
 if(extra!==undefined||!/^[0-9a-f]{64}$/.test(mac)||!payload)return null;
 if(!timingSafeEqual(Buffer.from(mac),Buffer.from(signature(purpose,payload))))return null;
 try{
  const value=JSON.parse(Buffer.from(payload,"base64url").toString());
  if(!value||!Number.isSafeInteger(value.exp)||value.exp<Date.now()||!/^[a-f0-9]{64}$/.test(value.key))return null;
  return value;
 }catch{return null}
}
export function session(key){
 const value=Buffer.from(JSON.stringify({key,exp:Date.now()+604800000})).toString("base64url");
 return value+"."+signature("session",value);
}
export const cookie=(name,value,seconds)=>"__Host-"+name+"="+value+"; Path=/; Max-Age="+seconds+"; Secure; HttpOnly; SameSite=Lax";
export function begin(){
 const verifier=randomBytes(32).toString("hex");
 return {cookie:cookie("qk-state",verifier,600),url:site+"/connect-vercel?challenge="+sha(verifier)};
}
export function identity(grant,verifier){
 const data=verify("connect",grant);
 if(!data||!verifier||sha(verifier)!==data.challenge||data.owner!==sha(process.env.QUANTKIT_OWNER.trim().toLowerCase()))return null;
 return data.key;
}
