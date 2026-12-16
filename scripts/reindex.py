import json,re,sys,hashlib,subprocess,fitz
from pathlib import Path
pdf=Path(sys.argv[1])
digest=hashlib.sha256(pdf.read_bytes()).hexdigest()
assert digest=='c5976e28cd061390244fa0299e162078f01694f81614f574d37ff2a3d882f165'
doc=fitz.open(pdf)
starts=[3,51,69,95,180,206,240,264,278,297,308,374,426,476,493,510,526,562,600,612,633,641,663,688,766,814,819,823,834,841,850,861,866,870,877,887,905,923,937]
titles="Number System|HCF and LCM|Decimal Fractions|Simplification|Square Roots and Cube Roots|Average|Problems on Numbers|Problems on Ages|Surds and Indices|Logarithms|Percentage|Profit and Loss|Ratio and Proportion|Partnership|Chain Rule|Pipes and Cisterns|Time and Work|Time and Distance|Boats and Streams|Problems on Trains|Alligation or Mixture|Simple Interest|Compound Interest|Area|Volume and Surface Area|Races and Games of Skill|Calendar|Clocks|Stocks and Shares|Permutations and Combinations|Probability|True Discount|Banker’s Discount|Heights and Distances|Odd Man Out and Series|Tabulation|Bar Graphs|Pie Chart|Line Graphs".split('|')
chapters=[dict(title=t,start=s+9,sets=[]) for t,s in zip(titles,starts)]
root=Path(__file__).resolve().parent
cache=root/'.cache'
cache.mkdir(exist_ok=True)
if not (cache/'words').exists():
 words={}
 for n,page in enumerate(doc,1):
  words[n]=[[round(x),round(y),t] for x,y,_,_,t,*_ in page.get_text('words') if ((x<80 or 290<x<350) and re.fullmatch(r'\d+[.)]',t)) or t.startswith(('EXERCISE','Directions','Direction:')) or t in ('ANSWERS','SOLUTIONS','Ex.','Sol.')]
 json.dump(words,open(cache/'words','w'))
if not (cache/'pages').exists():subprocess.run(['pdftotext','-layout',str(pdf),str(cache/'pages')],check=True)
ps=['']+(cache/'pages').read_text().split('\f')
w={int(i):p for i,p in json.load(open(cache/'words')).items()}
w[223]=[] # duplicate answer page replaces printed page 214
for token in w[934]:
 if token==[52,619,"24."]:token[2]="23." # repeated 24, first is 23 by order
def heads(k):return [(i,y) for i,p in w.items() for x,y,t in p if t.startswith(k)]
ex,ans,sol=map(heads,('EXERCISE','ANSWERS','SOLUTIONS'))
assert len(ex)==len(ans)==len(sol)==63,(len(ex),len(ans),len(sol))
def locate(a,b,size):
 candidates={}
 for i in range(a[0],b[0]+1):
  for x,y,t in w.get(i,[]):
   if not a<(i,y)<b or not re.fullmatch(r'\d+[.)]',t):continue
   num=int(t[:-1])
   if not 1<=num<=size:continue
   offset=x-(266 if x>280 else 0)
   if not 36<=offset<=68:continue
   score=abs(offset+5*len(str(num))-61)
   if num not in candidates or score<candidates[num][0]:candidates[num]=score,[i,x,y]
 return {n:v[1] for n,v in candidates.items()}
for k,(a,b,c) in enumerate(zip(ex,ans,sol)):
 i=max(j for j,z in enumerate(chapters) if z['start']<=a[0])
 end=min(ex[k+1] if k+1<len(ex) else (962,0),(chapters[i+1]['start'],0) if i<38 else (962,0))
 key=' '.join(ps[b[0]:c[0]+1]).split('ANSWERS')[-1].split('SOLUTIONS')[0]
 keys={int(n):v.upper() for n,v in re.findall(r'(\d+)\.?\s*\(([a-eA-E])\)',key)}
 size=max(keys)
 q=locate(a,b,size);s=locate(c,end,size)
 if a[0]==219:
  for n in range(68,84):q.pop(n,None)
 missing=[n for n in range(1,size+1) if n not in q]
 if missing:print(a[0],size,len(missing),missing[:24])
 rows=[[n,keys.get(n,''),q[n],s.get(n)] for n in range(1,size+1) if n in q]
 for row in rows:
  if row[3] is None:
   row.append(next((s[j][0] for j in range(row[0]-1,0,-1) if j in s),c[0]))
 chapters[i]['sets'].append(dict(start=a[0],key=b[0],boundary=b[1],solutions=c[0],rows=rows))
sets=[s for ch in chapters for s in ch['sets']]
rows=[r for s in sets for r in s['rows']]
print(len(sets),len(rows),sum(bool(r[1]) for r in rows),sum(bool(r[3]) for r in rows))
for i,ch in enumerate(chapters):
 end=chapters[i+1]['start'] if i<38 else 962
 ch['examples']=sorted([[n,y] for n in range(ch['start'],end) for x,y,t in w[n] if t=='Ex.' and (n,y)<(ch['sets'][0]['start'],next(y for k,y in ex if k==ch['sets'][0]['start']))])
 assert ch['sets']
print(sum(len(c['examples']) for c in chapters))
json.dump(dict(hash=digest,chapters=chapters),open(root.parent/'web/book.json','w'),separators=(',',':'))
