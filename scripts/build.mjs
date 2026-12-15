import {existsSync,readFileSync,writeFileSync,mkdirSync,readdirSync,copyFileSync} from "node:fs";
import {extname} from "node:path";
const types={".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".html":"text/html; charset=utf-8",".webmanifest":"application/manifest+json",".svg":"image/svg+xml",".woff":"font/woff",".png":"image/png",".txt":"text/plain; charset=utf-8"};
const files={};
for(const name of readdirSync("web",{recursive:true,withFileTypes:false})){
 const ext=extname(name),mime=types[ext];
 if(!mime)continue;
 const base64=[".png",".woff"].includes(ext);
 files["/"+name]={mime,base64,content:readFileSync("web/"+name,base64?"base64":"utf8")};
}
const code=readFileSync("worker/index.mjs","utf8");
mkdirSync("dist/server",{recursive:true});mkdirSync("dist/.openai",{recursive:true});
if(existsSync('.openai/hosting.json'))copyFileSync(".openai/hosting.json","dist/.openai/hosting.json");
writeFileSync("dist/server/index.js",code+"\nconst files="+JSON.stringify(files)+";\nexport default {fetch(request,env){return serve(request,env,files)}};\n");
console.log("Built QuantKit Worker with",Object.keys(files).length,"assets.");
