export function login(){
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sign in · QuantKit</title><link rel="icon" href="/logo.svg"><link rel="stylesheet" href="/style.css">
 <style>body{display:grid;place-items:center;min-height:100dvh;padding:20px}article{max-width:430px;width:100%;overflow:hidden}.hero{border:0;border-radius:0;min-height:174px;justify-content:center}.hero img{width:340px;height:162px;object-fit:contain}.hero{padding:8px}.inside{padding:30px}.brand{margin-bottom:24px}h1{font-size:1.7rem}p{margin-top:12px;line-height:1.6}.btn{width:100%;text-decoration:none;margin-top:24px;display:flex;align-items:center;justify-content:center;font-weight:bold;min-height:50px}.detail{font-size:.89rem;text-align:center}</style></head>
 <body><article class="card"><div class="hero"><img src="/calc.svg" alt=""></div><div class="inside"><div class="brand"><img src="/logo.svg" width="36" alt="">Quant<span>Kit</span></div>
 <h1>Your practice space</h1><p id="message">Sign in with the account you use for QuantKit to continue your practice sets and timed quizzes.</p>
 <a class="btn primary" id="enter" href="/signin-with-chatgpt">Continue with ChatGPT</a><p class="detail">Private access · Use the same Google account</p></div></article>
 <script>
 const params=new URLSearchParams(location.search);
 if(params.has("install"))sessionStorage.setItem("install-quantkit","yes");
 const grant=new URLSearchParams(location.hash.slice(1)).get("grant");
 if(grant){
   history.replaceState(null,"","/");
   const msg=document.querySelector("#message"),button=document.querySelector("#enter");
   button.hidden=true;msg.textContent="Verifying your account…";
   fetch("/auth/finish",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({grant})}).then(async r=>{
    if(!r.ok)throw Error();
    const install=sessionStorage.getItem("install-quantkit");sessionStorage.removeItem("install-quantkit");location.replace(install?"/?install=1":"/");
   }).catch(()=>{msg.textContent="The sign-in link expired or belongs to another browser. Please sign in again.";button.hidden=false});
 }
 </script></body></html>`;
}
