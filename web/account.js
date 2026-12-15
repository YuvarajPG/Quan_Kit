"use strict";
const accountKey=document.querySelector('meta[name="quant-account"]').content;
const accountEmail=decodeURIComponent(document.querySelector('meta[name="quant-email"]').content);
const guest=accountKey==="guest";
const storeName="quantkit.v2."+accountKey;
let canSave=true,revision=0,dirty=false,started=false,busy=false,again=false,version=0;
let phase="loading",lastSync=0,delay,installPrompt=null;
let installed=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const syncLabel={local:"On this device",loading:"Connecting…",saving:"Syncing…",ready:"Synced",queued:"Changes saved on this device",offline:"Offline · Sync pending",login:"Sign in again",error:"Sync paused",full:"Progress storage full"};
const syncIcon=()=>phase==="ready"?"cloud-check":phase==="offline"||phase==="error"||phase==="login"?"cloud-off":"cloud-upload";
function read(){
 try{return JSON.parse(localStorage.getItem(storeName))}catch{canSave=false;return null}
}
function cache(){
 try{localStorage.setItem(storeName,JSON.stringify({revision,dirty,state:data}));canSave=true;return true}
 catch{canSave=false;return false}
}
function initial(){
 let saved=read();
 if(!guest&&sessionStorage.getItem("importPractice")){
  sessionStorage.removeItem("importPractice");
  const local=JSON.parse(localStorage.getItem("quantkit.v2.guest")||"null");
  if(local?.state){
   saved={state:saved?QuantState.merge(saved.state,local.state):local.state,dirty:true,revision:saved?.revision||0};
   localStorage.setItem(storeName,JSON.stringify(saved));localStorage.removeItem("quantkit.v2.guest");
  }
 }
 if(saved){revision=saved.revision;dirty=saved.dirty;return saved.state}
 let legacy=null;
 try{
   if(!localStorage.getItem("quantkit.v1.migrated"))legacy=JSON.parse(localStorage.getItem("quantkit.v1"));
 }catch{canSave=false}
 if(!legacy)return QuantState.migrate(empty());
 const state=QuantState.migrate(legacy);
 dirty=true;
 try{
   localStorage.setItem(storeName,JSON.stringify({revision,dirty,state}));
   localStorage.setItem("quantkit.v1.migrated",accountKey);
 }catch{canSave=false}
 return state;
}
function updateStatus(value){
 phase=guest?"local":value;
 const title=syncLabel[phase];
 const badge=document.querySelector(".account");
 if(badge){badge.dataset.status=phase;badge.title="Account · "+title}
 for(const node of document.querySelectorAll(".sync-text"))node.textContent=title;
 for(const node of document.querySelectorAll(".sync-glyph"))node.innerHTML=ic(syncIcon(),21);
 const desc=document.querySelector("#sync-desc");
 if(desc)desc.textContent=syncDescription();
 const sign=document.querySelector("#renew");
 if(sign)sign.hidden=phase!=="login";
}
function save(){
 version++;dirty=true;
 if(!cache())notify("Device storage unavailable. Keep this page open until sync finishes.",5000);
 updateStatus(navigator.onLine?"queued":"offline");
 clearTimeout(delay);
 delay=setTimeout(()=>sync(),300);
}
function adopt(state){
 const active=data.active;
 data=state;
 if(active||data.active){
   if(active?.id!==data.active?.id)modal.close();
   report=data.active?null:data.last;view="quiz";
 }
 if(started)render();
}
async function callApi(method,body){
 const opts={method,mode:"same-origin",credentials:"same-origin",cache:"no-store",
  headers:{"x-quantkit-account":accountKey},signal:AbortSignal.timeout(10000)};
 if(body){opts.headers["Content-Type"]="application/json";opts.body=body;opts.keepalive=body.length<45000}
 const response=await fetch("/api/progress?revision="+revision,opts);
 if(response.redirected||response.status===401||response.status===403||response.headers.get("content-type")?.includes("text/html"))throw Error("login");
 if(response.status===409)return "conflict";
 if(response.status===413)throw Error("full");
 if(!response.ok)throw Error("error");
 return response.status===204?null:response.json();
}
async function sync(manual=false){
 if(guest){updateStatus("local");return}
 if(busy){again=true;return}
 if(!navigator.onLine){updateStatus("offline");if(manual)notify("Reconnect to sync.");return}
 busy=true;
 try{
   clearTimeout(delay);
   if(dirty||manual)updateStatus("saving");
   for(let i=0;i<4;i++){
     const reading=version;
     const update=await callApi("GET");
     if(reading!==version){again=true;break}
     if(update&&update.revision>revision){
       revision=update.revision;
       adopt(dirty?QuantState.merge(data,update.state):update.state);
       cache();
     }else if(update&&update.revision===0&&revision>0){
       revision=0;dirty=true;
     }
     if(dirty){
       const sending=version;
       const reply=await callApi("PUT",JSON.stringify({revision,state:data}));
       if(reply==="conflict")continue;
       if(sending!==version){again=true;break}
       revision=reply.revision;dirty=false;cache();
     }
     lastSync=Date.now();updateStatus("ready");
     if(manual)notify("Progress synced");
     return;
   }
   updateStatus("queued");
 }catch(e){
   updateStatus(!navigator.onLine?"offline":(["login","full"].includes(e.message)?e.message:"error"));
   if(manual)notify(syncDescription(),5000);
 }finally{
   busy=false;
   if(again){again=false;clearTimeout(delay);delay=setTimeout(()=>sync(),350)}
 }
}
function syncDescription(){
 if(phase==="login")return "Your session expired. Sign in with the same account to continue syncing.";
 if(phase==="full")return "The account storage limit was reached. New progress is saved on this device.";
 if(!canSave&&dirty)return "Keep this page open until your changes reach the server.";
 if(phase==="offline"||phase==="error")return "Your progress stays on this device. Sync will retry when you reconnect.";
 if(phase==="ready"&&lastSync)return "Last checked at "+new Date(lastSync).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})+".";
 return "Keeping your app and website up to date.";
}
function accountButton(){
 const first=accountEmail.slice(0,1).toUpperCase();
 return btn("account",/^[A-Z0-9]$/.test(first)?first:ic("user-round",21),"account",`data-status="${phase}" title="Account · ${syncLabel[phase]}" aria-label="Account, sync and app installation" aria-haspopup="dialog"`);
}
function accountPanel(){
 if(guest){
  openModal("Your account",`<section class="guest-panel">
   <div class="guest-summary"><span class="tile blue">${ic("user-round",22)}</span><div><h3>Guest mode</h3><p>Progress is saved in this browser. Sign in to sync across devices.</p></div></div>
   <div class="guest-actions">
    <div id="google-slot" aria-live="polite">${googleEnabled?'<div class="google-loading" role="status"><span></span>Google…</div>':"<p>Google sign-in unavailable. Continue as guest.</p>"}</div>
    ${installed?"":btn("install",ic("download",18)+"Install app","btn secondary")}
    ${btn("close","Continue as guest","link guest-continue")}
   </div></section>`);
  if(googleEnabled)void googleLogin();
  return;
 }
 openModal("Your account",`<div class="account-line"><span class="tile blue">${ic("user-round",23)}</span><h3 id="profile-email"></h3></div>
 <section class="cloud-panel"><div class="account-line"><span class="sync-glyph">${ic(syncIcon(),21)}</span><div><h3 class="sync-text">${syncLabel[phase]}</h3><p id="sync-desc"></p></div></div>
 <p>Your answers, practice sets, quizzes and daily goal sync between devices using this account.</p>
 <div class="account-buttons">${btn("refresh",ic("refresh-cw",16)+"Sync now","btn secondary")}<a class="btn primary" href="/" target="_top" id="renew" hidden>Sign in</a></div></section>
 <div class="install-info"><h3>QuantKit on your phone</h3><p>Sign in with the same Google account on your other devices.</p>
 ${installed?`<div class="installed">${ic("circle-check",18)} Running as an app</div>`:btn("install",ic("download",18)+"Install app","btn primary")}</div>
 <div class="sign-row">${btn("logout",ic("log-out",17)+"Sign out","link")}</div>`);
 $("#profile-email").textContent=accountEmail;updateStatus(phase);
}
function showInstall(){
 const apple=/iPad|iPhone|iPod/.test(navigator.userAgent);
 const android=/Android/.test(navigator.userAgent);
 const how=[
  ["Android","Open QuantKit in Chrome. Tap the three-dot menu, choose Add to Home screen or Install and create shortcut, then tap Install."],
  ["iPhone or iPad","Open QuantKit in Safari. Tap Share, choose Add to Home Screen, enable Open as Web App if shown, then tap Add."],
  ["Desktop","Open QuantKit in Chrome or Edge and select the install icon in the address bar, or choose Install QuantKit in the browser menu."]
 ];
 const order=apple?[1,0,2]:android?[0,1,2]:[0,2,1];
 openModal("Install QuantKit",`<div class="install-lead"><img src="/app-192.png" width="65" height="65" alt=""><div><h3>QuantKit</h3><p>Practise on your phone and pick up where you left off on the web.</p></div></div>
 ${installed?`<div class="installed">${ic("circle-check",20)} Running as an app</div>`:`<div id="prompt-area">${installPrompt?btn("install-native",ic("download",19)+"Install QuantKit","btn primary"):""}</div>
 ${order.map(i=>`<div class="guide"><h3>${how[i][0]}</h3><p>${how[i][1]}</p></div>`).join("")}`}
 <div class="modal-bottom">${btn("close","Done","btn secondary")}</div>`);
}
async function installNative(){
 if(!installPrompt){showInstall();return}
 const prompt=installPrompt;installPrompt=null;
 try{await prompt.prompt();const result=await prompt.userChoice;if(result.outcome==="accepted"){modal.close();return}}catch{}
 showInstall();
}
async function logout(){
 if(dirty||busy){
   await sync();
   if(dirty||busy){
     openModal("Sync in progress",`<p>Some answers are still on this device. Sync them before signing out to see them on another device.</p><div class="modal-bottom">${btn("account","Back to account","btn secondary")}<a class="btn primary" href="/logout" target="_top">Sign out anyway</a></div>`);
     return;
   }
 }
 openModal("Sign out of QuantKit?",`<p>Your synced progress stays in your account. You can return with the same login.</p><div class="modal-bottom">${btn("close","Cancel","btn secondary")}<a class="btn primary" href="/logout" target="_top">Sign out</a></div>`);
}
window.addEventListener("beforeinstallprompt",e=>{
 e.preventDefault();installPrompt=e;
 if(document.querySelector("#prompt-area"))$("#prompt-area").innerHTML=btn("install-native",ic("download",19)+"Install QuantKit","btn primary");
});
window.addEventListener("appinstalled",()=>{installed=true;installPrompt=null;modal.close();render();notify("QuantKit installed")});
window.addEventListener("online",()=>sync());
window.addEventListener("offline",()=>updateStatus("offline"));
window.addEventListener("pageshow",e=>{if(e.persisted)sync()});
document.addEventListener("visibilitychange",()=>{if(started&&(!document.hidden||dirty))sync()});
window.addEventListener("storage",e=>{
 if(e.key==="quantkit.theme"){document.documentElement.dataset.theme=e.newValue||"light";renderHead();return}
 if(e.key!==storeName||!e.newValue)return;
 const current=read();if(!current||current.revision<revision)return;
 version++;
 revision=current.revision;dirty=current.dirty;
 adopt(current.state);
 if(dirty){updateStatus("queued");clearTimeout(delay);delay=setTimeout(()=>sync(),900)}
 else{lastSync=Date.now();updateStatus("ready")}
});
async function launch(){
 if("serviceWorker" in navigator)navigator.serviceWorker.register("/sw.js").catch(()=>{});
 const connect=sync();
 await Promise.race([connect,new Promise(resolve=>setTimeout(resolve,2000))]);
 started=true;render();tick();
 setInterval(tick,500);
 document.addEventListener("visibilitychange",tick);
 setInterval(()=>{if(!document.hidden&&phase!=="login")sync()},15000);
 if(new URLSearchParams(location.search).has("install")){
   history.replaceState(null,"","/");showInstall();
 }
}
const googleEnabled=guest&&document.querySelector('meta[name="google-ready"]')?.content==="yes";
let googleScript,googleConfig,requestedAt=0;
function loadGoogle(){
 if(window.google?.accounts?.id)return Promise.resolve();
 return googleScript??=new Promise((ok,fail)=>{
  const script=document.createElement("script");
  script.src="https://accounts.google.com/gsi/client";
  script.async=true;
  const timer=setTimeout(()=>script.onerror(),12000);
  script.onload=()=>{clearTimeout(timer);ok()};
  script.onerror=()=>{clearTimeout(timer);googleScript=null;script.remove();fail()};
  document.head.append(script);
 });
}
function signInConfig(){
 // Start the short-lived nonce only on account interaction.
 if(!googleConfig||Date.now()-requestedAt>240000){
  requestedAt=Date.now();
  googleConfig=fetch("/auth/google",{cache:"no-store",signal:AbortSignal.timeout(10000)})
   .then(r=>{if(!r.ok)throw Error();return r.json()})
   .catch(e=>{googleConfig=null;throw e});
 }
 return googleConfig;
}
if(googleEnabled){
 const warm=()=>loadGoogle().catch(()=>{});
 if(window.requestIdleCallback)window.requestIdleCallback(warm,{timeout:1200});
 else setTimeout(warm,300);
 document.addEventListener("pointerdown",e=>{
  if(e.target.closest('[data-action="account"]')){
   warm();signInConfig().catch(()=>{});
  }
 },{passive:true});
}
async function googleLogin(){
 const box=$("#google-slot");
 try{
  const [config]=await Promise.all([signInConfig(),loadGoogle()]);
  if(!box.isConnected||!modal.open)return;
  google.accounts.id.initialize({...config,auto_select:false,callback:async ({credential})=>{
   try{
    const r=await fetch("/auth/google",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({credential})});
    if(!r.ok)throw Error();
    if(Object.keys(data.events).length||data.active){
     if(confirm(tr("Move guest progress into this account?")))sessionStorage.setItem("importPractice","1");
    }
    location.replace("/");
   }catch{googleConfig=null;notify(tr("Google sign-in unavailable. Continue as guest."))}
  }});
  const mount=document.createElement("div");
  mount.className="google-mount";
  box.append(mount);
  const ready=()=>box.querySelector(".google-loading")?.remove();
  google.accounts.id.renderButton(mount,{theme:"outline",size:"large",width:Math.min(400,box.clientWidth),locale:language});
  const frame=mount.querySelector("iframe");
  if(frame)frame.addEventListener("load",ready,{once:true});
  setTimeout(ready,1500);
 }catch{box.textContent=tr("Google sign-in unavailable. Continue as guest.")}
}
