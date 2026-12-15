import {mkdirSync,readdirSync,cpSync} from 'node:fs';
mkdirSync('public',{recursive:true});
for(const file of readdirSync('web')){
 if(file==='index.html'||(file.endsWith('.js')&&file!=='sw.js'))continue;
 cpSync('web/'+file,'public/'+file,{recursive:true});
}
