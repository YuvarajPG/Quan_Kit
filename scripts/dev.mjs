// Local-only preview for the managed runner. This file is never packaged.
import {createServer} from "node:http";
import {localDb} from "../tests/db.mjs";
import "./build.mjs";
import worker from "../dist/server/index.js";
const env={DB:localDb()};
const arg=key=>process.argv[process.argv.indexOf(key)+1];
createServer(async(req,res)=>{
 try{
  const headers=new Headers(req.headers);
  headers.set("oai-authenticated-user-id","demo-device-test");
  headers.set("oai-authenticated-user-email","learner@example.test");
  const chunks=[];
  for await(const item of req)chunks.push(item);
  const request=new Request("http://localhost"+req.url,{method:req.method,headers,body:chunks.length?Buffer.concat(chunks):undefined});
  const result=await worker.fetch(request,env);
  res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()));
 }catch{res.writeHead(500);res.end()}
}).listen(process.argv.includes("--port")?Number(arg("--port")):4173,process.argv.includes("--host")?arg("--host"):"127.0.0.1");
