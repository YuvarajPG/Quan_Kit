import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import {generateKeyPairSync,sign} from "node:crypto";
import {googleAccount} from "../lib/google.mjs";
import handler from "../api/quantkit.mjs";
test("Guest homepage is open, progress stays protected",async()=>{
 const res={setHeader(){},end(body){this.body=body}};
 await handler({query:{},cookies:{}},res);
 assert.match(res.body,/content="guest"/);
 assert.doesNotMatch(res.body,/ChatGPT/);
 await handler({query:{op:"progress"},cookies:{}},res);
 assert.equal(res.statusCode,401);
});
test("Google sign-in validates issuer, nonce, audience and signature",async t=>{
 const {privateKey,publicKey}=generateKeyPairSync("rsa",{modulusLength:2048});
 const enc=x=>Buffer.from(JSON.stringify(x)).toString("base64url");
 t.mock.method(globalThis,"fetch",async()=>Response.json({keys:[{...publicKey.export({format:"jwk"}),kid:"1"}]}));
 const env={GOOGLE_CLIENT_ID:"test"};
 const input=enc({alg:"RS256",kid:"1"})+"."+enc({nonce:"abc",aud:"test",email:"test@example.com",email_verified:true,sub:"42",exp:Math.floor(Date.now()/1000)+100,iss:"https://accounts.google.com"});
 const token=input+"."+sign("RSA-SHA256",Buffer.from(input),privateKey).toString("base64url");
 assert.ok((await googleAccount(token,"abc",env)).key);
 assert.equal(await googleAccount(token,"wrong",env),null);
 assert.equal(await googleAccount(token,"abc",{GOOGLE_CLIENT_ID:"another"}),null);
 assert.equal(await googleAccount(input+".AAAA","abc",env),null);
});
test("2,016 localized questions, steps and answers",()=>{
 const scope=vm.createContext({document:{documentElement:{}},assert});
 for(const name of ["math","locale"])vm.runInContext(readFileSync("web/"+name+".js","utf8"),scope);
 vm.runInContext(`for(language of ["hi","ta","te"])for(let t=0;t<7;t++)for(let d=0;d<3;d++)for(let n=1;n<=32;n++){
 const q=localQuestion(t,d,n),m=n+2,x=n%5+1,p=5*(1+n%12);
 const expected=[[m,m,m],[6*m,30*m,30*m],[p*m,100*m,(100+p)*m*9],[(x+1)*m,(x+1)*m,(x+1)*m],[q.text.split(" —")[0].split(", ").reduce((s,v)=>s+Number(v),0)/3,2*m+3,2*m+4],[m,2*m,6*m-6],[18*m,5*m,8*m]][t][d];
 assert.equal(q.value,expected);
 assert.ok(q.options.includes(q.value)&&new Set(q.options).size===4&&q.steps.length>=2);
 }`,scope);
});
