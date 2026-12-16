const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const html=fs.readFileSync(__dirname+"/../web/book.html","utf8"),data=JSON.parse(fs.readFileSync(__dirname+"/../web/book.json"));
const sets=data.chapters.flatMap(c=>c.sets),all=sets.flatMap(s=>s.rows);
assert.equal(data.chapters.length,39);assert.equal(sets.length,63);
assert.equal(all.length,5530);assert.equal(all.filter(r=>r[1]).length,5526);
for(const set of sets){
 assert.equal(new Set(set.rows.map(r=>r[0])).size,set.rows.length);
 for(const [n,key,q,s] of set.rows){
  assert.match(key,/^[ABCDE]?$/);
  assert(q[0]>=set.start&&q[0]<=set.key&&q[0]!==223);
  assert(q[1]>=36&&q[1]<=345&&q[2]<792);
  if(s)assert(s[0]>=set.solutions&&s[0]<=961)
 }
}
const elements={};
for(const [,name] of html.matchAll(/id="(\w+)"/g))elements[name]={style:{},classList:{toggle(){}},replaceChildren(...children){this.children=children},scrollTo(){},decode:async()=>{},selectedIndex:0};
for(const k of ["count","mins"])elements[k].value=10;
const scope=vm.createContext({assert,data,document:{getElementById:k=>elements[k],body:elements.work,createElement:()=>({setAttribute(){}})},Option:class{},setInterval(){},localStorage:{setItem(){},getItem(){}}});
vm.runInContext(html.split("<script>")[1].split("</script>")[0].replace("/*PAGES*/null","new Array(962).fill('offline')"),scope);
vm.runInContext(`init(data);
for(let i=0;i<39;i++){
 $('chapter').onchange({target:{value:i}});
 for(let j=0;j<chapter().sets.length;j++){
  $('set').onchange({target:{value:j}});assert.equal(position[0],row()[2][0]);
  selected=row()[1];$('submit').onclick();assert(current().ok);
  $('solution').onclick();$('focus').onclick();$('next').onclick();$('prev').onclick();
 }
 $('start').onclick();assert(quiz.items.length);selected=row()[1];$('submit').onclick();finish();assert(review);finish();assert(!quiz);
}
$('read').onclick();showPage(961);assert.equal(pageNum,961);`,scope);
console.log("39 chapters, 63 sets, 5530 positions, 5526 marked keys, quiz and review OK");
