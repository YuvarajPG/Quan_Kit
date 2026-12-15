import {createPublicKey,verify as check,randomBytes} from "node:crypto";
import {sha,signature,cookie} from "./session.mjs";
export const newNonce=()=>randomBytes(32).toString("hex");
export async function googleAccount(token,nonce,env=process.env){
 const id=env.GOOGLE_CLIENT_ID;
 if(!id||!nonce||typeof token!=="string"||token.length>8192)return null;
 const [head,body,sig,...more]=token.split(".");
 if(!sig||more.length)return null;
 const parse=x=>JSON.parse(Buffer.from(x,"base64url"));
 const h=parse(head),p=parse(body);
 if(h.alg!=="RS256"||p.aud!==id||p.nonce!==nonce||!p.sub||p.email_verified!==true||!p.email||!Number.isInteger(p.exp)||p.exp<=Date.now()/1000||!["accounts.google.com","https://accounts.google.com"].includes(p.iss))return null;
 const res=await fetch("https://www.googleapis.com/oauth2/v3/certs",{signal:AbortSignal.timeout(6000)});
 if(!res.ok)return null;
 const jwk=(await res.json()).keys.find(k=>k.kid===h.kid&&k.kty==="RSA");
 if(!jwk||!check("RSA-SHA256",Buffer.from(head+"."+body),createPublicKey({key:jwk,format:"jwk"}),Buffer.from(sig,"base64url")))return null;
 const email=p.email.toLowerCase();
 const owner=email.endsWith("@gmail.com")&&email===env.QUANTKIT_OWNER?.toLowerCase();
 return {email,key:owner&&env.QUANTKIT_OWNER_KEY||sha("google:"+p.sub)};
}
export function googleSession(account){
 const payload=Buffer.from(JSON.stringify({...account,exp:Date.now()+604800000})).toString("base64url");
 return cookie("qk",payload+"."+signature("session",payload),604800);
}
