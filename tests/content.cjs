const assert=require('node:assert/strict');
const {topics,generate,makeSet,format,gcd,lcm}=require('../web/math.js');
let checked=0;
for (let t=0;t<7;t++)for(let d=0;d<3;d++){
 const wordings=new Set();
 for(let i=0;i<1800;i++){
  const q=generate(t,d,i);
  const {value:v,text,options,steps}=q;
  wordings.add(text);
  assert.ok(Number.isSafeInteger(v)&&v>0,JSON.stringify(q));
  assert.equal(new Set(options).size,4);
  assert.ok(options.includes(v));
  assert.ok(steps.length>=2&&!/NaN|undefined|Infinity/.test(JSON.stringify(q)));
  assert.ok(steps.at(-1).includes(String(v)),JSON.stringify(q));
  assert.equal(new Set(options.map(x=>format(q,x))).size,4);
  const [a,b,c,e]=text.match(/\d+/g).map(Number);
  const alt=i%2;
  const commonDiv=(a,b,c)=>Array.from({length:Math.min(a,b)},(_,j)=>j+1).filter(j=>!(a%j||b%j||(c&&c%j))).pop();
  const commonMult=(a,b,c)=>{let x=a;while(x%b||(c&&x%c))x+=a;return x};
  const expected=[
   [()=>commonDiv(a,b),()=>commonDiv(a,b,c),()=>alt?commonDiv(b-a,c-b):a*b/c],
   [()=>commonMult(a,b),()=>commonMult(a,b,c),()=>alt?commonMult(c,e,+text.match(/\d+/g)[4])+b:commonMult(b,c,e)-a%commonMult(b,c,e)],
   [()=>alt?a/b*100:b*a/100,()=>alt?(b-a)*100/a:b*100/(100-a),()=>alt?c*10000/((100+b)*(100-a)):a*(100+b)*(100-c)/10000],
   [()=>alt?a*b/(b+c):b*c/a,()=>alt?a*c/(b+c+e):c*(b+a)/(b-a),()=>alt?(+text.match(/\d+/g)[4])/(a*c/(b*e)+c/e+1):b*c/(b*e-a*(+text.match(/\d+/g)[4]))*((+text.match(/\d+/g)[4])-e)],
   [()=>text.match(/\d+/g).map(Number).reduce((p,c)=>p+c)/text.match(/\d+/g).length,()=>alt?(a*b+c)/(b+1):a*b-e,()=>alt?(a*b+c*e)/(a+c):c+e*a],
   [()=>alt?a/b:a*b,()=>alt?a*b/c:1/(1/a+1/b),()=>alt?(1-c*(1/a+1/b))*b:1/(1/a-1/b)],
   [()=>alt?a/b:a*b,()=>alt?a*b/3.6:a/3.6,()=>alt?(a+b)*3.6/(c+e):2/(1/a+1/b)]
  ][t][d]();
  assert.ok(Math.abs(v-expected)<1e-5,JSON.stringify({q,expected}));
  checked++;
 }
 console.log(topics[t].name,d,wordings.size,'variations');
 for(let j=0;j<20;j++){
  const qs=makeSet(t,d,20);assert.equal(new Set(qs.map(q=>q.text)).size,20);
 }
}
assert.deepEqual(makeSet(0,0,10,true)[0].options,[6,8,12,18]);
assert.equal(new Set(makeSet(-1,0,7).map(q=>q.t)).size,7);
console.log(checked,"question and answer checks passed");
