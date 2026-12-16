"use strict";
const topics = [
  {name:"HCF", subtitle:"Highest Common Factor",icon:"hcf",color:"blue",
   meaning:"The HCF is the largest whole number that divides every given number without a remainder. Use it to make the biggest equal groups or pieces.",
   formulas:[
    ["List the factors","HCF = largest shared factor","A factor divides a number exactly. Write the factors of each number and look for the largest one in every list."],
    ["Prime factor method","Multiply the shared primes using their lowest powers.","Break each number into prime factors. For each prime, keep only as many copies as every number has. If none are shared, the HCF is 1."],
    ["Shortcut for two numbers","HCF = (a × b) ÷ LCM","Use this when you know both positive numbers, a and b, and their LCM."],
    ["Same remainder","HCF of the differences","If a divisor leaves the same remainder each time, it divides the differences exactly. For a known remainder, subtract it from each number first."]]},
  {name:"LCM",subtitle:"Least Common Multiple",icon:"layers",color:"purple",
   meaning:"The LCM is the smallest positive number that is a multiple of every given number. Use it when events repeat and you want to find when they meet again.",
   formulas:[
    ["List the multiples","LCM = first positive shared multiple","Multiply each number by 1, 2, 3 and so on. Find the smallest result in all the lists."],
    ["Prime factor method","Multiply all primes using their highest powers.","Include every different prime you see. For each one, take the largest number of copies found in any one number."],
    ["Shortcut for two numbers","LCM = (a × b) ÷ HCF","Here a and b are positive numbers. Divide by the HCF to avoid counting common factors twice."],
    ["Repeating events","Next meeting = LCM of the intervals","Convert all intervals to the same unit first. The events must start together."]]},
  {name:"Percentages",subtitle:"Parts out of a hundred",icon:"percent",color:"orange",
   meaning:"Percent means “out of 100”. For example, 25% means 25 out of 100, which equals one quarter.",
   formulas:[
    ["Find a part","Part = (percentage ÷ 100) × whole","To calculate 20% of 80, multiply 0.2 by 80."],
    ["Find the percentage","Percentage = (part ÷ whole) × 100","Use the total as the denominator."],
    ["Find the original value","Whole = (part × 100) ÷ percentage","A 20% discount leaves 80% of the original price."],
    ["Percentage change","Change % = (change ÷ original) × 100","For successive changes, use each new amount as the base for the next change."]]},
  {name:"Ratios",subtitle:"Comparing and sharing quantities",icon:"chart-pie",color:"teal",
   meaning:"A ratio compares two quantities in the same units. A ratio of 2 ∶ 3 means that for every 2 parts of the first quantity, there are 3 parts of the second.",
   formulas:[
    ["Simplify a ratio","a ∶ b = (a ÷ HCF) ∶ (b ÷ HCF)","Divide both numbers by the same common factor to keep the ratio unchanged."],
    ["Divide a total in the ratio a ∶ b","One part = total ÷ (a + b)","Multiply one part by a to get the first share or by b to get the second."],
    ["When the difference is known","One part = difference ÷ (larger − smaller)","Use the difference between the two ratio numbers in the denominator."],
    ["Link two ratios","If A ∶ B = a ∶ b and B ∶ C = c ∶ d, then A ∶ B ∶ C = ac ∶ bc ∶ bd","Scale each ratio so that the shared quantity B has the same value."]]},
  {name:"Averages",subtitle:"Finding the arithmetic mean",icon:"chart-column",color:"pink",
   meaning:"The average is what each item would have if the total were shared equally.",
   formulas:[
    ["Arithmetic mean","Average = sum of values ÷ count","Add every value, then divide by the number of values. Count zeroes too."],
    ["Recover a total","Total = average × count","Subtract the sum of the known items to find a missing value."],
    ["Add or replace a value","New average = updated total ÷ updated count","When you replace a value, subtract the old one and add the new one. The count stays the same."],
    ["Combined average","(Total of group A + total of group B) ÷ total count","Find each group’s total first. Larger groups carry more weight."]]},
  {name:"Time and Work",subtitle:"Work rates and combined effort",icon:"briefcase-business",color:"gold",
   meaning:"Treat one complete job as 1 unit of work. A person who finishes it in 5 days does 1/5 of the job per day. Assume steady rates throughout.",
   formulas:[
    ["Individual rate","Work per day = 1 ÷ days for the whole job","To find the work done, multiply the daily rate by the days worked."],
    ["Two people working together","Days together = (a × b) ÷ (a + b)","If they take a and b days separately, their combined daily rate is 1/a + 1/b. Take the reciprocal to get days."],
    ["Equal workers","Workers × days = constant","For the same job, doubling the number of equally efficient workers halves the days required."],
    ["Remaining work","Time left = work left ÷ current rate","If someone leaves, subtract the completed fraction first, then use the rate of the remaining workers."]]},
  {name:"Speed and Distance",subtitle:"Speed, distance and travel time",icon:"gauge",color:"cyan",
   meaning:"Speed tells you how far something travels in one unit of time. For example, 60 km/h means 60 kilometres in one hour at a steady speed.",
   formulas:[
    ["The basic relationship","Distance = speed × time","Speed = distance ÷ time. Time = distance ÷ speed."],
    ["Unit conversion","km/h to m/s → multiply by 5/18","To go from m/s to km/h, multiply by 18/5. Convert minutes into hours by dividing by 60."],
    ["Average speed","Total distance ÷ total time","For two equal distances at speeds a and b, use (2 × a × b) ÷ (a + b)."],
    ["Relative speed","Opposite directions → add speeds","In the same direction, use the difference in speeds. To cross completely, two trains cover the sum of their lengths relative to each other."]]}
];
const levels=["Easy","Medium","Hard"];
const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=arr=>arr[rand(0,arr.length-1)];
function shuffled(arr){
  const r=arr.slice();
  for(let i=r.length-1;i;i--){const j=rand(0,i); [r[i],r[j]]=[r[j],r[i]];}
  return r;
}
function gcd(a,b){while(b) [a,b]=[b,a%b];return a}
const lcm=(a,b)=>a/gcd(a,b)*b;
const seq=(n,start=1)=>Array.from({length:n},(_,i)=>i+start);
const factors=n=>seq(n).filter(f=>n%f===0);
function primes(n){
 const list=[];
 for(let f=2;f<=n;f++)while(n%f===0){list.push(f);n/=f}
 return list.join(" × ")||"1";
}
const join=ns=>ns.slice(0,-1).join(", ")+" and "+ns.at(-1);
const ratio=(a,b)=>a+" ∶ "+b;
function format(q,v){
 if(v==null)return "Unanswered";
 const u=q.unit;
 if(u==="₹")return u+v;
 if(u==="%")return v+u;
 return String(v)+(u?" "+(v===1 && ["days","hours","minutes","seconds"].includes(u)?u.slice(0,-1):u):"");
}
function question(t,d,text,value,steps,unit="",distractors=[],fixed=false){
 const answers=[value];
 let delta=Math.max(1,Math.round(value/10));
 for(const v of [...distractors, value-delta, value+delta, value+2*delta, value+3*delta]){
   if(v>0&&Number.isInteger(v)&&!answers.includes(v))answers.push(v);
   if(answers.length===4)break;
 }
 return {t,d,text,value,unit,steps,options:fixed?answers.sort((a,b)=>a-b):shuffled(answers)};
}
function basicHcf(ns,d=0,fixed=false){
 const v=ns.reduce(gcd), small=d===0;
 const steps=small ? [
   ...ns.map(n=>`List the factors of ${n} → ${factors(n).join(", ")}.`),
   `The common factors are ${factors(v).join(", ")}. The greatest is ${v}, so the HCF is ${v}.`
 ]:[
   ...ns.map(n=>`${n} = ${primes(n)}.`),
   `Keep only the prime factors that appear in every number, using the fewest copies of each. ${v===1?"There are none, so the HCF is 1.":`The HCF is ${primes(v)} = ${v}.`}`
 ];
 return question(0,d,`What is the HCF of ${join(ns)}?`,v,steps,"",fixed?[6,8,18]:[...factors(v).reverse().slice(1,3),v*2,v*3],fixed);
}
function basicLcm(ns,d=0){
 const v=ns.reduce(lcm);
 const steps=d===0 ? [
   ...ns.map(n=>`Multiples of ${n} → ${seq(v/n).map(x=>x*n).join(", ")}.`),
   `The first positive number in both lists is ${v}. That is the LCM.`
 ]:[
   ...ns.map(n=>`${n} = ${primes(n)}.`),
   `Take each prime the most times it occurs in any one number. The LCM is ${primes(v)} = ${v}.`
 ];
 return question(1,d,`What is the LCM of ${join(ns)}?`,v,steps,"",[v/2,v*2,v+ns[0],Math.max(...ns)]);
}
function generate(t,d,k=rand(0,5)){
 const q=(...args)=>question(t,d,...args);
 const alt=k%2;
 if(t===0){
  if(!d){let r=rand(2,9);return basicHcf(pick([[2,3],[3,4],[2,5],[3,5],[4,5],[3,7],[2,7],[4,7]]).map(n=>r*n))}
  const m=rand(4,19);
  if(d===1&&!alt)return basicHcf(pick([[4,6,9],[3,5,8],[4,5,7],[5,8,12]]).map(n=>n*m),d);
  if(d===1){
   const [a,b]=pick([[3,5],[5,7],[4,9],[7,8]]).map(n=>m*n);
   return q(`Two ribbons are ${a} cm and ${b} cm long. What is the longest equal length you can cut from both without any waste?`,m,[
    "Each piece must divide both lengths exactly. The longest possible piece is their HCF.",
    `Factor the lengths. ${a} = ${primes(a)} and ${b} = ${primes(b)}.`,
    `The shared prime factors give ${primes(m)} = ${m}. Each piece is ${m} cm long.`
   ],"cm",[2*m,m-1,m+3]);
  }
  if(alt){
   const r=rand(1,m-1), x=rand(3,9), a=m*x+r,b=a+3*m,c=b+5*m;
   return q(`What is the greatest number that divides ${a}, ${b} and ${c} leaving the same remainder each time?`,m,[
    "Subtract consecutive numbers. Their common remainder cancels out.",
    `${b} − ${a} = ${b-a} and ${c} − ${b} = ${c-b}. Find the HCF of the differences.`,
    `${b-a} = 3 × ${m} and ${c-b} = 5 × ${m}. Since 3 and 5 share no factor above 1, the HCF is ${m}.`,
    `Check by dividing the original numbers by ${m}. Each leaves a remainder of ${r}.`
   ],"",[r,m*3,m+1]);
  }
  const a=m*rand(2,6),b=a+m;
  return q(`Two numbers have HCF ${m} and LCM ${lcm(a,b)}. If one number is ${a}, what is the other?`,b,[
   "For two positive numbers, their product equals HCF × LCM.",
   `The product is ${m} × ${lcm(a,b)} = ${a*b}.`,
   `Divide by the known number. ${a*b} ÷ ${a} = ${b}.`
  ],"",[a,a+2*m,a-m]);
 }
 if(t===1){
  if(!d){const m=rand(1,5);return basicLcm(pick([[2,3],[3,4],[2,5],[3,5],[4,5],[3,7],[2,7],[4,6],[6,8],[2,8],[3,9]]).map(x=>x*m))}
  const m=rand(2,11);
  const [a,b,c]=pick([[2,3,4],[3,4,6],[4,5,6],[4,6,9],[3,5,6]]).map(n=>m*n);
  if(d===1&&!alt)return basicLcm([a,b,c],d);
  const v=lcm(a,b);
  if(d===1)return q(`Two bells ring every ${a} minutes and ${b} minutes. They ring together now. How long until they next ring together?`,v,[
   "Look for the smallest positive time that is a multiple of both intervals.",
   `The HCF of ${a} and ${b} is ${gcd(a,b)}. Use LCM = product ÷ HCF.`,
   `(${a} × ${b}) ÷ ${gcd(a,b)} = ${v}. They ring together again after ${v} minutes.`
  ],"minutes",[a+b,v*2,v/2]);
  const r=rand(1,a-1), w=lcm(v,c);
  if(alt)return q(`What is the smallest number greater than ${c} that leaves a remainder of ${r} when divided by ${a}, ${b} or ${c}?`,w+r,[
   `Subtract ${r} from the unknown number to get a common multiple of the three divisors.`,
   `LCM(${a}, ${b}) = ${v}. Then LCM(${v}, ${c}) = ${w}.`,
   `Restore the remainder. ${w} + ${r} = ${w+r}.`
  ],"",[w-r,w,2*w+r]);
  const base=rand(3,14)*w+rand(1,w-1);
  return q(`What is the smallest number you must add to ${base} to make it divisible by ${a}, ${b} and ${c}?`,w-base%w,[
   `Find the LCM. LCM(${a}, ${b}) = ${v}, then LCM(${v}, ${c}) = ${w}.`,
   `${base} = ${Math.floor(base/w)} × ${w} + ${base%w}. The remainder is ${base%w}.`,
   `The distance to the next multiple is ${w} − ${base%w} = ${w-base%w}.`
  ],"",[base%w,w,w-base%w+2]);
 }
 if(t===2){
  const p=pick([5,10,15,20,25,30,40,50,60,75]), n=rand(2,24)*20,a=n*p/100;
  if(!d&&!alt)return q(`What is ${p}% of ${n}?`,a,[
   `Percent means out of 100, so ${p}% = ${p}/100.`,
   `Multiply by the whole. (${p} × ${n}) ÷ 100 = ${a}.`
  ],"",[a+10,n-a,2*a]);
  if(!d)return q(`${a} is what percentage of ${n}?`,p,[
   `Use percentage = (part ÷ whole) × 100. The part is ${a} and the whole is ${n}.`,
   `(${a} ÷ ${n}) × 100 = ${p}%.`
  ],"%",[100-p,p+5,p-5]);
  if(d===1&&!alt)return q(`After a ${p}% discount, a bag costs ₹${n-a}. What was its original price?`,n,[
   `The price left is 100% − ${p}% = ${100-p}% of the original.`,
   `${100-p}% corresponds to ₹${n-a}, so 1% corresponds to ₹${n/100}.`,
   `Multiply by 100 to get the original price of ₹${n}.`
  ],"₹",[n-a,n+a,n-10]);
  if(d===1)return q(`The price of a ticket rises from ₹${n} to ₹${n+a}. What is the percentage increase?`,p,[
   `The increase is ₹${n+a} − ₹${n} = ₹${a}.`,
   `Divide by the original price, then multiply by 100. (${a} ÷ ${n}) × 100 = ${p}%.`
  ],"%",[p-10,p+10,100-p]);
  const x=pick([10,20,25,40,50]),y=pick([10,20,30,40,50]),base=rand(2,14)*200, after=base*(100+x)/100, final=after*(100-y)/100;
  if(!alt)return q(`A shop increases a price of ₹${base} by ${x}% and then offers a ${y}% discount. What is the final price?`,final,[
   `After the increase, the price is ₹${base} × ${100+x}/100 = ₹${after}.`,
   `Apply the discount to ₹${after}. The discount is ₹${after} × ${y}/100 = ₹${after-final}.`,
   `Subtract the discount. ₹${after} − ₹${after-final} = ₹${final}.`
  ],"₹",[base*(100+x-y)/100,base,after,final+20]);
  const f=rand(2,12)*200, initial=f*(100-x)/100,end=initial*(100+y)/100;
  return q(`A number decreases by ${x}%, then the result increases by ${y}% to give ${end}. Find the original number.`,f,[
   `Undo the increase. ${end} represents ${100+y}% of the reduced value.`,
   `Reduced value = ${end} × 100 ÷ ${100+y} = ${initial}.`,
   `That is ${100-x}% of the original. The original number is ${initial} × 100 ÷ ${100-x} = ${f}.`
  ],"",[end,initial,f+100]);
 }

 if(t===3){
  const [a,b]=pick([[2,3],[3,5],[4,7],[5,8],[3,7],[2,5],[5,6],[4,5]]), m=rand(3,22),x=a*m,y=b*m;
  if(!d&&!alt)return q(`Red and blue beads are in the ratio ${ratio(a,b)}. If there are ${x} red beads, how many blue beads are there?`,y,[
   `The ${a} red parts equal ${x} beads. One part = ${x} ÷ ${a} = ${m}.`,
   `There are ${b} blue parts, so the number of blue beads is ${b} × ${m} = ${y}.`
  ],"",[m,x,x+y]);
  if(!d)return q(`Divide ₹${x+y} in the ratio ${ratio(a,b)}. How much is the smaller share?`,x,[
   `Add the ratio numbers. ${a} + ${b} = ${a+b} parts.`,
   `One part is ₹${x+y} ÷ ${a+b} = ₹${m}.`,
   `The smaller share has ${a} parts. ${a} × ₹${m} = ₹${x}.`
  ],"₹",[y,m,x+m]);
  if(d===1&&!alt)return q(`Two numbers are in the ratio ${ratio(a,b)}. Their difference is ${y-x}. Find their sum.`,x+y,[
   `The difference represents ${b} − ${a} = ${b-a} parts.`,
   `One part = ${y-x} ÷ ${b-a} = ${m}.`,
   `Together they have ${a+b} parts. The sum is ${a+b} × ${m} = ${x+y}.`
  ],"",[x,y,x+y+m]);
  if(d===1){
   const z=rand(b+1,b+6);
   return q(`Three friends share ₹${x+y+z*m} in the ratio ${ratio(a,b)} ∶ ${z}. How much does the second friend get?`,y,[
    `There are ${a} + ${b} + ${z} = ${a+b+z} parts in all.`,
    `One part = ₹${x+y+z*m} ÷ ${a+b+z} = ₹${m}.`,
    `The second friend gets ${b} × ₹${m} = ₹${y}.`
   ],"₹",[x,z*m,m]);
  }
  if(alt){
   const u=rand(2,6),v=rand(7,11);
   return q(`A ∶ B = ${ratio(a,b)} and B ∶ C = ${ratio(u,v)}. If A + B + C = ${m*(a*u+b*u+b*v)}, find C.`,m*b*v,[
    `Multiply the first ratio by ${u} and the second by ${b} so B has ${b*u} parts in both.`,
    `A ∶ B ∶ C = ${ratio(a*u,b*u)} ∶ ${b*v}. The total is ${a*u+b*u+b*v} parts.`,
    `One part = ${m*(a*u+b*u+b*v)} ÷ ${a*u+b*u+b*v} = ${m}. Therefore C = ${b*v} × ${m} = ${m*b*v}.`
   ],"",[m*a*u,m*b*u,m*(a+b)*u]);
  }
  return q(`Two amounts are in the ratio ${ratio(a,b)}. Adding ₹${m} to each changes the ratio to ${ratio(a+1,b+1)}. Find the original larger amount.`,y,[
   `Call one original part x. The new amounts are ${a}x + ${m} and ${b}x + ${m}.`,
   `Cross-multiply. ${b+1}(${a}x + ${m}) = ${a+1}(${b}x + ${m}).`,
   `Collect the terms. ${b-a}x = ${(b-a)*m}, so x = ${m}.`,
   `The original larger amount is ${b} × ₹${m} = ₹${y}.`
  ],"₹",[x,x+m,y+m,m]);
 }
 if(t===4){
  const a=rand(12,60),b=rand(1,10),n=rand(4,10);
  if(!d){
   const list=alt?[a-b,a-1,a,a+1,a+b]:[a-b,a,a+b];
   return q(`What is the average of ${join(list)}?`,a,[
    `Add the values. ${list.join(" + ")} = ${a*list.length}.`,
    `Divide by the number of values. ${a*list.length} ÷ ${list.length} = ${a}.`
   ],"",[a-2,a+1,a+3]);
  }
  if(d===1&&!alt)return q(`The average of ${n} numbers is ${a}. The sum of the first ${n-1} numbers is ${a*(n-1)-b}. What is the last number?`,a+b,[
   `Total = average × count = ${a} × ${n} = ${a*n}.`,
   `Subtract the known sum. ${a*n} − ${a*(n-1)-b} = ${a+b}.`
  ],"",[a,a-b,b]);
  if(d===1)return q(`A player averages ${a} runs in ${n} innings and scores ${a+(n+1)*b} in the next. What is the new average?`,a+b,[
   `The old total was ${n} × ${a} = ${a*n} runs.`,
   `The new total is ${a*n} + ${a+(n+1)*b} = ${(n+1)*(a+b)} over ${n+1} innings.`,
   `New average = ${(n+1)*(a+b)} ÷ ${n+1} = ${a+b}.`
  ],"",[a,a+b*2,a+b+1]);
  if(alt){
   const m=rand(6,16),c=rand(1,2), h=a+(n+m)*c;
   return q(`A group of ${n} students averages ${a} marks and another group of ${m} averages ${h} marks. Find the average for all students together.`,a+m*c,[
    `The two totals are ${n} × ${a} = ${n*a} and ${m} × ${h} = ${m*h}.`,
    `The combined total is ${n*a+m*h} for ${m+n} students.`,
    `Divide by the combined count. ${n*a+m*h} ÷ ${m+n} = ${a+m*c}.`
   ],"",[a+n*c,a+m*c+2,a,h]);
  }
  const first=a+rand(1,5);
  return q(`The mean of ${n} observations is ${a}. When a value of ${first} is replaced, the mean rises by ${b}. What is the new value that replaced it?`,first+n*b,[
   `A rise of ${b} in the mean adds ${n} × ${b} = ${n*b} to the total.`,
   `Only one value changed. Add this increase to the original value, ${first}.`,
   `The new value is ${first} + ${n*b} = ${first+n*b}.`
  ],"",[n*b,first+b,a+n*b]);
 }
 if(t===5){
  const m=rand(2,12), n=rand(3,12);
  if(!d&&!alt)return q(`A worker makes ${m} chairs per day. How many chairs can the worker make in ${n} days?`,m*n,[
   "Work done = work per day × number of days.",
   `${m} × ${n} = ${m*n} chairs.`
  ],"",[m+n,m*(n-1),m*(n+1)]);
  if(!d)return q(`One person can finish a job in ${m*n} days. How many days will ${m} equally fast people take together?`,n,[
   `The job requires ${m*n} person-days of work.`,
   `Divide by the number of people. ${m*n} ÷ ${m} = ${n} days.`
  ],"days",[m,m*n,n+2]);
  const [a,b]=pick([[2,2],[3,6],[4,12],[5,20]]).map(x=>x*m);
  const both=a*b/(a+b);
  if(d===1&&!alt)return q(`A can finish a job in ${a} days and B in ${b} days. How long will they take together?`,both,[
   `Their daily rates are 1/${a} and 1/${b} of the job.`,
   `Add the rates. 1/${a} + 1/${b} = ${a+b}/${a*b} = 1/${both} of the job per day.`,
   `They finish the whole job in ${both} days.`
  ],"days",[a+b,a,b,both+2]);
  if(d===1)return q(`${m} workers finish a task in ${n*2} days. How many days would ${2*m} equally efficient workers need?`,n,[
   `The total work is ${m} × ${n*2} = ${m*n*2} worker-days.`,
   `With ${m*2} workers, time = ${m*n*2} ÷ ${m*2} = ${n} days.`
  ],"days",[2*n,4*n,n+1]);
  if(alt){
   const j=rand(1,both-1),left=b-j*(b/a+1);
   return q(`A and B can finish a job alone in ${a} and ${b} days respectively. After ${j} ${j===1?"day":"days"} together, A leaves. How many more days will B need?`,left,[
    `Treat the job as ${b} units. A completes ${b/a} per day and B completes 1 per day.`,
    `Together they finish ${j} × ${b/a+1} = ${j*(b/a+1)} units before A leaves.`,
    `There are ${b} − ${j*(b/a+1)} = ${left} units left. At 1 unit a day, B needs ${left} more days.`
   ],"days",[b-j,both-j,left+j,both]);
  }
  return q(`Two taps together fill a tank in ${both} hours. The first tap alone takes ${a} hours. How long would the second tap take alone?`,b,[
   `The combined hourly rate is 1/${both} and the first tap’s rate is 1/${a}.`,
   `Subtract. 1/${both} − 1/${a} = ${a-both}/${a*both} = 1/${b} tank per hour.`,
   `The second tap fills the whole tank in ${b} hours.`
  ],"hours",[a+both,a-both,b+both]);
 }
 if(t===6){
  const v=rand(5,20)*5,h=rand(2,8);
  if(!d&&!alt)return q(`A train travels at ${v} km/h for ${h} hours. How far does it travel?`,v*h,[
   "Use distance = speed × time. The time is already in hours.",
   `${v} × ${h} = ${v*h} km.`
  ],"km",[v+h,v*(h+1),v*(h-1)]);
  if(!d)return q(`A bus covers ${v*h} km in ${h} hours. What is its average speed?`,v,[
   "Average speed = total distance ÷ total time.",
   `${v*h} ÷ ${h} = ${v} km/h.`
  ],"km/h",[v+10,v-10,v*h]);
  const s=rand(3,14)*18,duration=rand(7,28);
  if(d===1&&!alt)return q(`Convert ${s} km/h to metres per second.`,s*5/18,[
   "1 km = 1,000 m and 1 hour = 3,600 seconds. Multiply by 1,000/3,600 = 5/18.",
   `(${s} ÷ 18) × 5 = ${s/18} × 5 = ${s*5/18} m/s.`
  ],"m/s",[s/3,s/2,s*5/18+5]);
  if(d===1)return q(`A train travelling at ${s} km/h passes a stationary pole in ${duration} seconds. How long is the train?`,s*5/18*duration,[
   `Convert speed to m/s. ${s} × 5/18 = ${s*5/18} m/s.`,
   "To pass a pole, the train moves its own length.",
   `Distance = ${s*5/18} × ${duration} = ${s*5/18*duration} m.`
  ],"m",[s*duration,s*5/18*(duration+1),s*5/18*(duration-1)]);
  if(alt){
   const u=rand(3,8)*18,rel=(s+u)*5/18,len=rel*duration,first=rand(10,Math.floor(len/10)-5)*10;
   return q(`Two trains, ${first} m and ${len-first} m long, move in opposite directions at ${s} km/h and ${u} km/h. How long do they take to cross each other completely?`,duration,[
    `Opposite directions mean the speeds add. ${s} + ${u} = ${s+u} km/h.`,
    `Convert to metres per second. ${s+u} × 5/18 = ${rel} m/s.`,
    `The trains cover both lengths. ${first} + ${len-first} = ${len} m.`,
    `Time = ${len} ÷ ${rel} = ${duration} seconds.`
   ],"seconds",[duration*2,duration+3,duration-2]);
  }
  const m=rand(2,9),[a,b]=pick([[10,15],[6,12],[7,42],[15,60]]).map(x=>m*x),dist=lcm(a,b),hours=dist/a+dist/b;
  return q(`A train travels to a station at ${a} km/h and returns along the same route at ${b} km/h. Find its average speed for the whole journey, excluding stops.`,2*dist/hours,[
   `Both legs have the same distance. Choose a convenient distance of ${dist} km each way.`,
   `The two times are ${dist} ÷ ${a} = ${dist/a} h and ${dist} ÷ ${b} = ${dist/b} h.`,
   `Total distance ÷ total time = ${dist*2} ÷ ${hours} = ${dist*2/hours} km/h.`
  ],"km/h",[(a+b)/2,a,b,b-2]);
 }
 throw new Error("Unknown topic");
}
function makeSet(t,d,count=10,first=false){
 const qs=[], seen=new Set();
 let order=[];
 const start=topics.map(()=>rand(0,1));
 for(let i=0;i<count;i++){
  if(!order.length)order=shuffled(topics.map((_,j)=>j));
  const id=t===-1?order.pop():t, level=d===-1?rand(0,2):d;
  let next;
  for(let j=0;j<150;j++){
   next=first&&i===0&&id===0&&level===0?basicHcf([24,36],0,true):generate(id,level,start[id]+Math.floor(i/(t===-1?7:1))+Math.floor(j/10));
   if(!seen.has(next.text))break;
  }
  seen.add(next.text);
  qs.push(next);
 }
 return qs;
}
if(typeof module!=="undefined")module.exports={topics,generate,makeSet,format,gcd,lcm};

// Adapted from R.S. Aggarwal, Quantitative Aptitude for Competitive Examinations.
// Each entry gives PDF page, example, prompt, answer, unit and original explanation.
const bookBank=[
[
[60,"2a","Which largest integer divides 42, 63 and 140 exactly?",7,"","42 and 63 share a greatest factor of 21.","140 = 6 × 21 + 14. The HCF of 21 and 14 is 7."],
[60,"2b","Calculate the HCF of 108, 288 and 360.",36,"","288 = 2 × 108 + 72. Then 108 = 72 + 36.","36 divides both 72 and 360. It is the greatest common factor."],
[61,"3","Find the HCF of 513, 1134 and 1215.",27,"","1134 − 2 × 513 = 108. Divide 513 by 108 to get remainder 81.","108 − 81 = 27. Both 81 and 1215 are multiples of 27."],
[62,"15","A measuring rod must fit exactly into lengths of 4 m 95 cm, 9 m and 16 m 65 cm. How long can the rod be at most?",45,"cm","Convert to centimetres to get 495, 900 and 1665.","900 − 495 = 405, then 495 − 405 = 90. The HCF of 405 and 90 is 45.","1665 = 37 × 45, so the same rod fits all three."],
[62,"16","A divisor leaves remainder 6 for 1657 and remainder 5 for 2037. Find the largest possible divisor.",127,"","Subtract the remainders to get 1651 and 2032.","2032 − 1651 = 381. Then 1651 − 4 × 381 = 127.","381 = 3 × 127. The HCF is 127, which exceeds both remainders."],
[62,"17","What is the largest divisor that leaves identical remainders for 62, 132 and 237?",35,"","Equal remainders cancel when the numbers are subtracted.","The differences are 70 and 105. Their HCF is 35.","All three leave remainder 27 when divided by 35."]
],[
[61,"6a","What is the least positive multiple shared by 87 and 145?",435,"","87 = 3 × 29 and 145 = 5 × 29.","Use each prime once here. 3 × 5 × 29 = 435."],
[61,"7","Find the LCM of 16, 24, 36 and 54.",432,"","16 = 2⁴, 24 = 2³ × 3, 36 = 2² × 3² and 54 = 2 × 3³.","Keep the highest power of each prime. 2⁴ × 3³ = 432."],
[62,"11","Two positive integers have ratio 3 ∶ 4 and LCM 84. Find the larger integer.",28,"","Write the integers as 3k and 4k. Their LCM is 12k.","12k = 84 gives k = 7. The larger number is 4 × 7 = 28."],
[63,"20","Find the smallest integer above 12 that leaves remainder 1 when divided by each of 6, 7, 8, 9 and 12.",505,"","Subtracting 1 must give a multiple of every divisor.","The LCM is 2³ × 3² × 7 = 504. Add 1 to get 505."],
[63,"22","What is the largest five-digit number divisible by 15, 21 and 36?",99540,"","Their LCM is 2² × 3² × 5 × 7 = 1260.","99,999 ÷ 1260 gives 79 whole multiples. 79 × 1260 = 99,540."],
[64,"26","Which smallest positive number leaves remainders 14, 19, 29 and 34 on division by 20, 25, 35 and 40 respectively?",1394,"","Each remainder is 6 less than its divisor. Adding 6 gives a common multiple.","The LCM is 2³ × 5² × 7 = 1400. Subtract 6 to obtain 1394."]
],[
[318,"5(i)","Express 2 as a percentage of 50.",4,"%","Divide the part by the whole. 2 ÷ 50 = 0.04.","Multiply by 100 to get 4%."],
[319,"6(ii)","9% of an unknown quantity equals 63. Find the quantity.",700,"","1% equals 63 ÷ 9 = 7.","100% equals 7 × 100 = 700."],
[319,"10","A television costs ₹13,407 including 9% sales tax. What was its price before tax?",12300,"₹","The final price represents 109% of the initial price.","Divide ₹13,407 by 109 to get ₹123 per percent. Multiply by 100."],
[319,"11","The gap between 31% and 13% of a number is 576. Find 17% of it.",544,"","The difference represents 18% of the number.","1% is 576 ÷ 18 = 32. Hence 17% is 17 × 32 = 544."],
[320,"14","Two positive numbers differ by 1660. If 7.5% of the larger equals 12.5% of the smaller, find the larger number.",4150,"","The larger-to-smaller ratio is 12.5 ∶ 7.5 = 5 ∶ 3.","Two parts equal 1660, so one part is 830. Five parts equal 4150."],
[319,"8","An investment of ₹72,318 accounts for 17% of annual earnings. What are the average monthly earnings?",35450,"₹","Divide by 17 to find 1% of annual income, ₹4,254.","Annual income is ₹425,400. Divide by 12 to get ₹35,450."]
],[
[436,"3","Solve the proportion 7 ∶ x = 17.5 ∶ 22.5.",9,"","Cross-multiply to get 17.5x = 7 × 22.5.","Divide by 17.5 to find x = 9."],
[438,"14(i)","Find the fourth proportional to 4, 9 and 12.",27,"","The required proportion is 4 ∶ 9 = 12 ∶ x.","4x = 9 × 12 = 108, so x = 27."],
[439,"17","A class has 16 girls for every 9 boys. What percentage of the class are girls?",64,"%","There are 16 + 9 = 25 equal parts.","Girls account for 16 ÷ 25 × 100 = 64%."],
[437,"9","If m ∶ n = 3 ∶ 2, what is the value of (4m + 5n) ÷ (4m − 5n)?",11,"","Use m = 3 and n = 2 because the common scale cancels.","The numerator is 12 + 10 = 22. The denominator is 12 − 10 = 2. Divide to get 11."],
[436,"2","A buyer pays ₹500 for 12 items. Tables cost ₹50 each and chairs ₹40 each. How many chairs per table were bought?",5,"","If all 12 were chairs, they would cost ₹480.","Each table adds ₹10. The extra ₹20 accounts for two tables.","There are 10 chairs and 2 tables, giving 5 chairs per table."],
[436,"7","A ∶ B = 3 ∶ 4, B ∶ C = 5 ∶ 7 and C ∶ D = 8 ∶ 9. In the simplest whole-number ratio A ∶ B ∶ C ∶ D, what is D?",63,"","Match B at 20 to get 15 ∶ 20 ∶ 28.","Match C at 56, giving 30 ∶ 40 ∶ 56 ∶ 63.","No factor above 1 divides all four terms. D is 63."]
],[
[215,"1","Calculate the mean of 354, 281, 623, 518, 447, 702 and 876.",543,"","The seven values add to 3801.","Divide by their count. 3801 ÷ 7 = 543."],
[215,"3","Six values average 60. Five are 30, 72, 53, 68 and 87. Find the missing value.",50,"","The total must be 6 × 60 = 360.","The given values total 310. Subtract to find 360 − 310 = 50."],
[216,"8","A purchase of 13 chairs and 5 tables costs ₹8,280. Each table costs ₹1,227 on average. Find the mean cost per chair.",165,"₹","The tables cost 5 × 1227 = ₹6,135.","The chairs cost ₹2,145 together. Divide by 13 to get ₹165."],
[216,"9","Five consecutive integers have mean 48. Multiply the smallest by the largest.",2300,"","The middle integer equals the mean, 48.","The endpoints are 46 and 50. Their product is 2300."],
[216,"11","Five diners spend ₹32 each. A sixth spends ₹80 more than the average for all six. How much do they spend altogether?",288,"₹","Let the average be x. The total is both 6x and 5 × 32 + x + 80.","Thus 5x = 240 and x = 48. The total is 6 × 48 = ₹288."],
[217,"15","The mean score on 13 papers is 40. The first seven average 42 and the last seven average 35. Find the seventh score.",19,"","The two groups total 7 × 42 + 7 × 35 = 539.","The seventh paper was counted twice. Subtract the actual total, 13 × 40 = 520.","The repeated score is 539 − 520 = 19."]
],[
[535,"2","Two people finish a job together in 15 days. B alone needs 20 days. How long does A need alone?",60,"days","Use a job of 60 units. Together they finish 4 units per day.","B completes 3 units daily. A completes 1 unit daily and needs 60 days."],
[537,"9","A works twice as fast as B. Together they finish in 18 days. How many days would A need alone?",27,"days","Let A complete 2 units daily and B complete 1.","Total work is 18 × 3 = 54 units. A needs 54 ÷ 2 = 27 days."],
[536,"7","Rahul takes twice as long as Manick and three times as long as Sachin. All three finish in 4 days. How many days would Rahul need alone?",24,"days","Their daily output ratio is 1 ∶ 2 ∶ 3.","Together they finish 6 units daily, so the job is 24 units. Rahul does 1 unit daily."],
[537,"11","A would take 80 days alone. A works for 10 days, then B finishes the rest in 42 days. How long would both take together from the start?",30,"days","A completes 1/8, leaving 7/8. B’s daily rate is (7/8) ÷ 42 = 1/48.","Together they finish 1/80 + 1/48 = 8/240 = 1/30 daily."],
[537,"12","A needs 10 days alone and B needs 20. Both start together. A stops two days before B completes the job. How many days pass in total?",8,"days","In the last two days B completes 2/20 = 1/10.","Together they complete 9/10 at a rate of 3/20 per day, taking 6 days.","Add the final 2 days to get 8 days."],
[538,"14","A takes 45 days alone and B takes 40. They start together. After A leaves, B works 23 more days to finish. For how many days did both work?",9,"days","B does 23/40 alone, leaving 17/40 for their joint work.","Their combined rate is 1/45 + 1/40 = 17/360.","Divide 17/40 by 17/360 to get 9 days."]
],[
[571,"1","A train maintains 82.6 km/h for 15 minutes. How many metres does it cover?",20650,"m","15 minutes is one quarter of an hour.","82.6 ÷ 4 = 20.65 km. Multiply by 1000 for 20,650 m."],
[571,"3","A cyclist travels 750 m in 2 minutes 30 seconds. Find the speed in km/h.",18,"km/h","Convert the time to 150 seconds. Speed is 750 ÷ 150 = 5 m/s.","Multiply by 18/5 to get 18 km/h."],
[572,"8","A journey takes 84 minutes. Two-thirds of the distance is covered at 4 km/h and the rest at 5 km/h. Find the total distance.",6,"km","For every 3 km, the time is 2/4 + 1/5 = 0.7 hours or 42 minutes.","84 minutes allows twice this distance, or 6 km."],
[573,"9","A traveller covers one-third of a route at 20 km/h, one-quarter at 30 km/h and the rest at 50 km/h. What is the overall average speed?",30,"km/h","Choose a 60 km route. Its sections are 20, 15 and 25 km.","Travel times are 1, 0.5 and 0.5 hours. Divide 60 km by 2 hours."],
[573,"12","Over 600 km, a faster train saves 3 hours by travelling 10 km/h faster than a slower train. Find the faster speed.",50,"km/h","If the faster speed is v, the time saved is 600/(v − 10) − 600/v = 3.","Multiplying through gives v(v − 10) = 2000, so (v − 50)(v + 40) = 0.","Only 50 is positive. The travel times are 12 and 15 hours."],
[574,"14","Walking at 3 km/h makes a person 40 minutes late. Walking at 4 km/h makes them 30 minutes early. How far is the destination?",14,"km","The two journeys differ by 70 minutes.","Each kilometre takes 20 minutes at 3 km/h and 15 minutes at 4 km/h.","The difference is 5 minutes per kilometre, so the route is 70 ÷ 5 = 14 km."]
]];
function bookPool(topic=-1,level=-1){
 return bookBank.flatMap((entries,t)=>topic!==-1&&t!==topic?[]:entries.flatMap(([page,example,text,value,unit,...steps],i)=>{
  const d=Math.floor(i/2);
  return level!==-1&&level!==d?[]:[{...question(t,d,text,value,steps,unit),page,example}];
 }));
}
function bookCounts(t,d){
 const limit=Math.min(20,bookPool(t,d).length);
 return [...new Set([5,10,15,20,limit].filter(n=>n<=limit))];
}
if(typeof module!=="undefined")Object.assign(module.exports,{bookPool,bookCounts});
