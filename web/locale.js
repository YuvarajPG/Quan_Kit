const languages={en:"English",hi:"हिन्दी",ta:"தமிழ்",te:"తెలుగు"};
let language="en";
try{const l=localStorage.getItem("quant.language");if(Object.hasOwn(languages,l))language=l}catch{}
document.documentElement.lang=language;
const dictionary=new Map();
function addWords(lines){
 for(const line of lines.trim().split("\n")){
  const cols=line.split("|");dictionary.set(cols[0],cols);
 }
}
const loc=(...items)=>items[["en","hi","ta","te"].indexOf(language)];
function tr(s){return dictionary.has(s)?loc(...dictionary.get(s))||s:s}
function translate(root){
 if(language==="en")return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 while(w.nextNode()){
  const node=w.currentNode,a=node.data.trim();
  if(!a||node.parentElement.closest("svg,.lang-choice,#profile-email,[lang=en]:not(html)"))continue;
  let b=tr(a);
  if(/^\d+ questions? (is|are) still/.test(a))b=a.split(" ")[0]+" · "+tr("Unanswered")+". "+tr("Accuracy counts submitted answers only.");
  if(a.startsWith("Accuracy is based on "))b=tr("Accuracy counts submitted answers only.");
  if(b===a&&/[A-Za-z]/.test(a)){
    for(const k of ["The correct answer is","Correct answer","Your answer","Answer","Example","Question","of","day streak","questions","sec per question","min","days","hours","minutes","seconds","correct","answered",...levels,...topics.map(t=>t.name)]){
     if(b.startsWith(k+" ")||b.endsWith(" "+k)||b.includes(" "+k+" ")||b===k)b=b.replace(k,tr(k));
    }
  }
  if(a!==b)node.data=node.data.replace(a,b);
 }
 for(const el of root.querySelectorAll("[aria-label],[title]"))for(const attr of ["aria-label","title"])if(el.hasAttribute(attr))el.setAttribute(attr,tr(el.getAttribute(attr)));
}
function languagePanel(){
 openModal("Language",Object.entries(languages).map(([id,name])=>btn("chooseLang",name+(id===language?ic("check",20):""),"lang-choice "+(id===language?"picked":""),'data-code="'+id+'" lang="'+id+'"')).join("")+
 '<section class="cloud-panel"><p>Use your location once to suggest a language. Coordinates stay on this device and are never saved.</p>'+btn("locate","Use my location","btn secondary")+'<p role="status" id="suggest"></p></section>');
}
function locateLanguage(){
 const out=$("#suggest");
 const fail=()=>out.textContent=tr("Location unavailable. Choose a language above.");
 if(!navigator.geolocation)return fail();
 out.textContent=tr("Checking location…");
 navigator.geolocation.getCurrentPosition(({coords:{latitude:y,longitude:x}})=>{
  const cities=[[13.08,80.27,"ta"],[11.66,78.15,"ta"],[9.92,78.12,"ta"],[8.73,77.7,"ta"],[11,76.95,"ta"],[17.39,78.49,"te"],[16.5,80.65,"te"],[17.69,83.2,"te"],[14.44,79.99,"te"],[15.8,78,"te"],[13.63,79.42,"te"],[28.6,77.2,"hi"],[26.85,80.95,"hi"],[25.6,85.1,"hi"],[23.25,77.4,"hi"],[26.9,75.8,"hi"],[21.25,81.63,"hi"]];
  const [distance,id]=cities.map(([a,b,k])=>[Math.hypot(a-y,b-x),k]).sort((a,b)=>a[0]-b[0])[0];
  out.textContent=distance<2.8?tr("Suggested language")+" · "+languages[id]:tr("Choose a language above.");
 },fail,{timeout:10000,enableHighAccuracy:false,maximumAge:0});
}
function chooseLanguage(b){
 language=b.dataset.code;document.documentElement.lang=language;
 try{localStorage.setItem("quant.language",language)}catch{}
 modal.close();render();
}
addWords(`Language|भाषा|மொழி|భాష
Use my location|मेरा स्थान देखें|என் இருப்பிடத்தைப் பயன்படுத்து|నా స్థానాన్ని ఉపయోగించు
Use your location once to suggest a language. Coordinates stay on this device and are never saved.|भाषा सुझाने के लिए एक बार स्थान देखें। स्थान न सहेजा जाता है, न भेजा जाता है।|மொழியைப் பரிந்துரைக்க ஒருமுறை இருப்பிடத்தைப் பயன்படுத்தலாம். இருப்பிடம் சேமிக்கப்படாது, பகிரப்படாது.|భాషను సూచించడానికి ఒకసారి స్థానాన్ని ఉపయోగించండి. స్థానం నిల్వ చేయబడదు, పంపబడదు.
Location unavailable. Choose a language above.|स्थान उपलब्ध नहीं है। ऊपर भाषा चुनें।|இருப்பிடம் கிடைக்கவில்லை. மேலே மொழியைத் தேர்ந்தெடுக்கவும்.|స్థానం అందుబాటులో లేదు. పైన భాషను ఎంచుకోండి.
Checking location…|स्थान खोज रहे हैं…|இருப்பிடம் தேடப்படுகிறது…|స్థానాన్ని గుర్తిస్తున్నాం…
Suggested language|सुझाई गई भाषा|பரிந்துரைக்கப்படும் மொழி|సూచించిన భాష
Choose a language above.|ऊपर भाषा चुनें।|மேலே மொழியைத் தேர்ந்தெடுக்கவும்.|పైన భాషను ఎంచుకోండి.
Practice|अभ्यास|பயிற்சி|సాధన
Timed quiz|समयबद्ध परीक्षा|நேரத் தேர்வு|సమయ పరీక్ష
Progress|प्रगति|முன்னேற்றம்|పురోగతి
Topics|विषय|தலைப்புகள்|అంశాలు
Choose a topic|विषय चुनें|தலைப்பைத் தேர்வுசெய்க|అంశాన్ని ఎంచుకోండి
Highest Common Factor|महत्तम समापवर्तक|மீப்பெரு பொது வகுத்தி|గరిష్ఠ సామాన్య భాజకం
Least Common Multiple|लघुत्तम समापवर्त्य|மீச்சிறு பொது மடங்கு|కనిష్ఠ సామాన్య గుణిజం
Percentages|प्रतिशत|சதவீதம்|శాతాలు
Parts out of a hundred|सौ में से हिस्से|நூறில் பங்கு|వందలో భాగాలు
Ratios|अनुपात|விகிதங்கள்|నిష్పత్తులు
Comparing and sharing quantities|राशियों की तुलना और बँटवारा|அளவுகளை ஒப்பிட்டுப் பிரித்தல்|పరిమాణాల పోలిక, పంపకం
Averages|औसत|சராசரி|సగటు
Finding the arithmetic mean|अंकगणितीय माध्य|கூட்டுச் சராசரி கணக்கிடுதல்|అంకగణిత సగటు
Time and Work|समय और कार्य|நேரமும் வேலையும்|కాలం, పని
Work rates and combined effort|कार्य दर और साझा काम|வேலை வீதமும் கூட்டு வேலையும்|పని రేటు, ఉమ్మడి పని
Speed and Distance|चाल और दूरी|வேகமும் தொலைவும்|వేగం, దూరం
Speed, distance and travel time|चाल, दूरी और यात्रा का समय|வேகம், தொலைவு, பயண நேரம்|వేగం, దూరం, ప్రయాణ సమయం
Formulas|सूत्र|சூத்திரங்கள்|సూత్రాలు
Worked examples|हल सहित उदाहरण|எடுத்துக்காட்டுகள்|ఉదాహరణలు
Example|उदाहरण|எடுத்துக்காட்டு|ఉదాహరణ
Question|प्रश्न|கேள்வி|ప్రశ్న
of|/|/|/
Daily goal|दैनिक लक्ष्य|தினசரி இலக்கு|రోజువారీ లక్ష్యం
day streak|दिन लगातार|நாட்கள் தொடர்ந்து|వరుస రోజులు
questions|प्रश्न|கேள்விகள்|ప్రశ్నలు
Easy|सरल|எளிது|సులభం
Medium|मध्यम|நடுத்தரம்|మధ్యస్థం
Hard|कठिन|கடினம்|కఠినం
Mixed|मिश्रित|கலவை|మిశ్రమం
Show solution|हल देखें|தீர்வு காண்க|పరిష్కారం
Hide solution|हल छिपाएँ|தீர்வை மறை|దాచు
Skip|छोड़ें|தவிர்|దాటవేయి
Submit answer|उत्तर दें|பதிலளி|సమర్పించు
Next question|अगला प्रश्न|அடுத்த கேள்வி|తదుపరి ప్రశ్న
Skip question|प्रश्न छोड़ें|தவிர்|దాటవేయి
Previous|पिछला|முந்தையது|మునుపటి
Clear|हटाएँ|நீக்கு|తొలగించు
answer|उत्तर|பதில்|జవాబు
Correct!|सही!|சரி!|సరైనది!
The correct answer is|सही उत्तर|சரியான விடை|సరైన సమాధానం
Step-by-step solution|चरणबद्ध हल|படிப்படியான தீர்வு|దశలవారీ పరిష్కారం
Answer|उत्तर|விடை|సమాధానం
Solution revealed · Unscored|हल देखा · अंक नहीं|தீர்வு காட்டப்பட்டது · மதிப்பெண் இல்லை|పరిష్కారం చూశారు · మార్కులు లేవు
Choose an answer first.|पहले उत्तर चुनें।|முதலில் விடையைத் தேர்வுசெய்க.|ముందు జవాబు ఎంచుకోండి.
View results|परिणाम देखें|முடிவு காண்க|ఫలితాలు
Test yourself against the clock.|समय के भीतर प्रश्न हल करें।|குறித்த நேரத்திற்குள் விடையளிக்கவும்.|సమయంలోపు పూర్తి చేయండి.
Topic|विषय|தலைப்பு|అంశం
All topics|सभी विषय|அனைத்தும்|అన్ని అంశాలు
Difficulty|कठिनाई|சிரம நிலை|కఠినత
Questions|प्रश्न|கேள்விகள்|ప్రశ్నలు
Time limit|समय सीमा|நேர வரம்பு|సమయ పరిమితి
min|मि.|நிமி.|ని.
days|दिन|நாட்கள்|రోజులు
hours|घंटे|மணி|గంటలు
minutes|मिनट|நிமிடங்கள்|నిమిషాలు
seconds|सेकंड|விநாடிகள்|సెకన్లు
sec per question|सेकंड प्रति प्रश्न|விநாடிகள் / கேள்வி|సెకన్లు / ప్రశ్న
Start quiz|शुरू करें|தொடங்கு|ప్రారంభించు
Finish early|अभी समाप्त करें|முன்பே முடி|ఇప్పుడే ముగించు
Finish quiz|समाप्त करें|முடி|ముగించు
Finish quiz?|परीक्षा समाप्त करें?|தேர்வை முடிக்கவா?|పరీక్ష ముగించాలా?
Keep going|जारी रखें|தொடர்க|కొనసాగించు
Your answers are saved as you go. The quiz submits automatically when the timer runs out. You can review all solutions at the end.|उत्तर सहेजे जाते हैं। समय पूरा होते ही परीक्षा समाप्त होगी। फिर सभी हल देखें।|பதில்கள் சேமிக்கப்படும். நேரம் முடிந்ததும் தேர்வு முடியும். பிறகு தீர்வுகளைக் காணலாம்.|జవాబులు నిల్వ అవుతాయి. సమయం ముగియగానే పరీక్ష ముగుస్తుంది. తర్వాత పరిష్కారాలు చూడవచ్చు.
Your progress|आपकी प्रगति|உங்கள் முன்னேற்றம்|మీ పురోగతి
Accuracy counts submitted answers only.|केवल दिए गए उत्तर गिने जाते हैं।|சமர்ப்பித்த பதில்கள் மட்டும் கணக்கிடப்படும்.|ఇచ్చిన జవాబులే లెక్కిస్తాం.
Accuracy|सटीकता|துல்லியம்|ఖచ్చితత్వం
Correct|सही|சரி|సరైనవి
correct|सही|சரி|సరైనవి
Answered|उत्तर दिए|பதிலளித்தவை|జవాబులు
answered|उत्तर दिए|பதிலளித்தவை|జవాబులు
Unanswered|अनुत्तरित|பதிலளிக்கவில்லை|జవాబు లేదు
Unscored|बिना अंक|மதிப்பிடாதவை|లెక్కించనివి
Topic accuracy|विषयवार सटीकता|தலைப்பு வாரியான துல்லியம்|అంశాల వారీ ఖచ్చితత్వం
No answers yet|अभी कोई उत्तर नहीं|இன்னும் பதில் இல்லை|ఇంకా జవాబులు లేవు
Last 7 days|पिछले 7 दिन|கடந்த 7 நாட்கள்|గత 7 రోజులు
Questions answered each day|रोज़ दिए गए उत्तर|தினமும் பதிலளித்த கேள்விகள்|రోజువారీ జవాబులు
Timed quizzes|समयबद्ध परीक्षाएँ|நேரத் தேர்வுகள்|సమయ పరీక్షలు
Take your first quiz to see your scores here.|अंक देखने के लिए परीक्षा दें।|மதிப்பெண் காணத் தேர்வு எழுதவும்.|మార్కుల కోసం పరీక్ష రాయండి.
Set up a quiz|परीक्षा तैयार करें|தேர்வை அமை|పరీక్ష ఏర్పాటు
Review latest quiz|पिछली परीक्षा देखें|கடைசித் தேர்வு|చివరి పరీక్ష
On this device|इस डिवाइस पर|இந்தச் சாதனத்தில்|ఈ పరికరంలో
Your account|आपका खाता|உங்கள் கணக்கு|మీ ఖాతా
Guest mode|अतिथि मोड|விருந்தினர்|అతిథి
Progress is saved in this browser. Sign in to sync across devices.|प्रगति इस ब्राउज़र में सहेजी जाती है। दूसरे डिवाइस पर देखने के लिए साइन इन करें।|முன்னேற்றம் இந்த உலாவியில் சேமிக்கப்படும். பிற சாதனங்களில் தொடர உள்நுழையவும்.|పురోగతి ఈ బ్రౌజర్‌లో నిల్వ అవుతుంది. ఇతర పరికరాల్లో కొనసాగడానికి సైన్ ఇన్ చేయండి.
Sign in with Google|Google से साइन इन करें|Google மூலம் உள்நுழைக|Googleతో సైన్ ఇన్ చేయండి
Continue as guest|अतिथि बने रहें|விருந்தினராகத் தொடர்க|అతిథిగా కొనసాగండి
Google sign-in unavailable. Continue as guest.|Google लॉगिन उपलब्ध नहीं है। अतिथि बने रहें।|Google உள்நுழைவு கிடைக்கவில்லை. விருந்தினராகத் தொடர்க.|Google లాగిన్ అందుబాటులో లేదు. అతిథిగా కొనసాగండి.
Install app|ऐप इंस्टॉल करें|செயலியை நிறுவு|యాప్ ఇన్‌స్టాల్ చేయి
Sign out|साइन आउट|வெளியேறு|సైన్ అవుట్
Cancel|रद्द करें|ரத்து|రద్దు
Save goal|लक्ष्य सहेजें|இலக்கைச் சேமி|లక్ష్యాన్ని సేవ్ చేయి
Questions per day|प्रतिदिन प्रश्न|தினசரி கேள்விகள்|రోజుకు ప్రశ్నలు
Time’s up|समय पूरा|நேரம் முடிந்தது|సమయం ముగిసింది
Quiz complete|परीक्षा पूरी|தேர்வு முடிந்தது|పరీక్ష పూర్తయింది
Practice complete|अभ्यास पूरा|பயிற்சி முடிந்தது|సాధన పూర్తయింది
New quiz|नई परीक्षा|புதிய தேர்வு|కొత్త పరీక్ష
New practice set|नया अभ्यास|புதிய பயிற்சி|కొత్త సాధన
View progress|प्रगति देखें|முன்னேற்றம் காண்க|పురోగతి
Review answers|उत्तर जाँचें|விடைகளைச் சரிபார்|జవాబుల సమీక్ష
Your answer|आपका उत्तर|உங்கள் பதில்|మీ జవాబు
Correct answer|सही उत्तर|சரியான விடை|సరైన జవాబు
Open any question to see the solution.|हल देखने के लिए प्रश्न खोलें।|தீர்வைக் காணக் கேள்வியைத் திறக்கவும்.|పరిష్కారం కోసం ప్రశ్న తెరవండి.`);
const lessons=[
["HCF","HCF(a,b) = a × b ÷ LCM(a,b)","सबसे बड़ा साझा गुणनखंड चुनें।","மிகப் பெரிய பொதுக் காரணியைத் தேர்ந்தெடு.","అతిపెద్ద ఉమ్మడి కారణాంకాన్ని ఎంచుకోండి."],
["LCM","LCM(a,b) = a × b ÷ HCF(a,b)","हर अभाज्य गुणनखंड की सबसे बड़ी घात लें।","ஒவ்வொரு பகா காரணியின் மிக உயர்ந்த அடுக்கை எடு.","ప్రతి ప్రధాన కారణాంకం యొక్క అత్యధిక ఘాతాన్ని తీసుకోండి."],
["Percentages","p% × N = p × N ÷ 100","प्रतिशत को 100 से भाग देकर राशि से गुणा करें।","சதவீதத்தை 100 ஆல் வகுத்து எண்ணால் பெருக்கவும்.","శాతాన్ని 100తో భాగించి మొత్తంతో గుణించండి."],
["Ratios","A ∶ B = a ∶ b → B = (A + B) × b ÷ (a + b)","कुल को हिस्सों के योग से बाँटें। फिर ज़रूरी हिस्से से गुणा करें।","மொத்தத்தை விகித உறுப்புகளின் கூட்டுத்தொகையால் வகுத்து, தேவையான உறுப்பால் பெருக்கவும்.","మొత్తాన్ని నిష్పత్తి పదాల మొత్తంతో భాగించి కావలసిన పదంతో గుణించండి."],
["Averages","(x₁ + … + xₙ) ÷ n","संख्याओं का योग उनकी गिनती से बाँटें।","எண்களின் கூட்டுத்தொகையை அவற்றின் எண்ணிக்கையால் வகுக்கவும்.","సంఖ్యల మొత్తాన్ని వాటి సంఖ్యతో భాగించండి."],
["Time and Work","1/T = 1/A + 1/B","एक दिन में किए गए काम को जोड़ें। इसका व्युत्क्रम कुल समय है।","ஒரு நாள் வேலை வீதங்களைக் கூட்டவும். அதன் தலைகீழ் மதிப்பே மொத்த நேரம்.","ఒక రోజు పని రేట్లను కలపండి. దాని విలోమమే మొత్తం సమయం."],
["Speed and Distance","d = v × t · v = d ÷ t","दूरी = चाल × समय। पहले इकाइयाँ मिलाएँ।","தொலைவு = வேகம் × நேரம். முதலில் அலகுகளைச் சரிபார்.","దూరం = వేగం × సమయం. ముందుగా ప్రమాణాలు సరిపోల్చండి."]
];
function localQuestion(t,d,n){
 const m=n+2,a=m*2,b=m*3,c=m*5;
 const show=(hi,ta,te)=>loc("",hi,ta,te);
 let text,value,steps,unit="";
 if(t<2){
  const nums=d===0?[a,b]:d===1?[a,b,c]:[6*m,10*m,15*m];
  const label=t?"LCM":"HCF",list=nums.join(", ");
  text=show(list+" का "+label+" क्या है?",list+" இன் "+label+" என்ன?",list+" యొక్క "+label+" ఎంత?");
  value=nums.reduce(t?lcm:gcd);
  if(!d){
   steps=nums.map(x=>x+" → "+(t?seq(value/x).map(i=>i*x):factors(x)).join(", "));
   steps.push(t?show("पहला साझा धनात्मक गुणज","முதல் பொது நேர்ம மடங்கு","మొదటి ఉమ్మడి ధన గుణిజం")+" = "+value:show("साझा गुणनखंड","பொதுக் காரணிகள்","ఉమ్మడి కారణాంకాలు")+" → "+factors(value).join(", "));
  }else{
   steps=nums.map(x=>x+" = "+primes(x));
   steps.push(t?loc(...lessons[1].slice(1)):show("हर संख्या में मौजूद गुणनखंडों की न्यूनतम घात लें।","அனைத்து எண்களிலும் உள்ள பகா காரணிகளின் குறைந்த அடுக்கை எடு.","ఉమ్మడి ప్రధాన కారణాంకాల కనిష్ఠ ఘాతాలు తీసుకోండి."));
  }
  steps.push(label+" = "+primes(value)+" = "+value);
 }else if(t===2){
  const p=5*(1+n%12),x=100*m,y=p*m;
  if(!d){
   text=show(x+" का "+p+"% कितना है?",x+" இன் "+p+"% என்ன?",x+" లో "+p+"% ఎంత?");
   value=y;steps=[p+"% = "+p+" ÷ 100",x+" × "+p+" ÷ 100 = "+y];
  }else if(d===1){
   text=show(p+"% छूट के बाद कीमत ₹"+(x-y)+" है। मूल कीमत?",p+"% தள்ளுபடிக்குப் பிறகு விலை ₹"+(x-y)+". அசல் விலை என்ன?",p+"% తగ్గింపు తర్వాత ధర ₹"+(x-y)+". అసలు ధర ఎంత?");
   value=x;unit="₹";steps=["100% − "+p+"% = "+(100-p)+"%",(x-y)+" × 100 ÷ "+(100-p)+" = "+x];
  }else{
   text=show("₹"+x*10+" पर पहले "+p+"% वृद्धि, फिर 10% छूट। अंतिम कीमत?","₹"+x*10+" மீது "+p+"% உயர்வு, பின்னர் 10% தள்ளுபடி. இறுதி விலை?","₹"+x*10+" పై "+p+"% పెంపు, తర్వాత 10% తగ్గింపు. చివరి ధర?");
   value=(x+y)*9;unit="₹";steps=[x*10+" × "+(100+p)+" ÷ 100 = "+(x+y)*10,(x+y)*10+" × 90 ÷ 100 = "+value];
  }
 }else if(t===3){
  const x=n%5+1,y=x+1,z=d===2?y+1:0,r=[x,y,z].filter(Boolean).join(" ∶ "),sum=x+y+z;
  text=r+" · "+(d===1?show("अंतर","வித்தியாசம்","తేడా"):show("कुल","மொத்தம்","మొత్తం"))+" = "+(d===1?m:m*sum)+". "+show("दूसरा हिस्सा कितना है?","இரண்டாம் பங்கு என்ன?","రెండవ భాగం ఎంత?");
  value=y*m;steps=[d===1?y+" − "+x+" = 1":r.replaceAll("∶","+")+" = "+sum,(d===1?m:m*sum)+" ÷ "+(d===1?1:sum)+" = "+m,y+" × "+m+" = "+value];
 }else if(t===4){
  if(!d){
   text=[a,b,a+3].join(", ")+" — "+show("औसत क्या है?","சராசரி என்ன?","సగటు ఎంత?");
   value=(a+b+a+3)/3;
   if(!Number.isInteger(value)){text=[a,b,m+3].join(", ")+" — "+show("औसत क्या है?","சராசரி என்ன?","సగటు ఎంత?");value=a+1}
   steps=[text.split(" —")[0].replaceAll(", "," + ")+" = "+value*3,value*3+" ÷ 3 = "+value];
  }else if(d===1){
   text=show("5 संख्याओं का औसत "+a+" है। पहली 4 का योग "+(a*4-3)+" है। अंतिम संख्या?","5 எண்களின் சராசரி "+a+". முதல் 4 எண்களின் கூடுதல் "+(a*4-3)+". கடைசி எண்?","5 సంఖ్యల సగటు "+a+". మొదటి 4 మొత్తం "+(a*4-3)+". చివరి సంఖ్య?");
   value=a+3;steps=[a+" × 5 = "+a*5,a*5+" − "+(a*4-3)+" = "+value];
  }else{
   text=show("10 छात्रों का औसत "+a+" और 20 का "+(a+6)+" है। संयुक्त औसत?","10 மாணவர்களின் சராசரி "+a+", 20 மாணவர்களின் சராசரி "+(a+6)+". மொத்தச் சராசரி?","10 మంది సగటు "+a+", 20 మంది సగటు "+(a+6)+". ఉమ్మడి సగటు?");
   value=a+4;steps=["10 × "+a+" + 20 × "+(a+6)+" = "+30*value,30*value+" ÷ 30 = "+value];
  }
 }else if(t===5){
  unit="days";
  if(!d){
   text=show("एक व्यक्ति "+a+" दिन में काम करता है। समान गति से 2 लोग कितने दिन लेंगे?","ஒருவர் "+a+" நாட்களில் செய்யும் வேலையை அதே வேகத்தில் இருவர் எத்தனை நாட்களில் செய்வர்?","ఒకరు "+a+" రోజుల్లో చేసే పనిని అదే వేగంతో ఇద్దరు ఎన్ని రోజుల్లో చేస్తారు?");
   value=m;steps=["1 ÷ "+a+" × 2 = 1/"+m,"1 ÷ (1/"+m+") = "+m];
  }else{
   text=show("A अकेले "+b+" और B अकेले "+2*b+" दिन लेते हैं। ","A தனியாக "+b+" நாட்கள், B தனியாக "+2*b+" நாட்கள் எடுப்பர். ","A ఒంటరిగా "+b+", B ఒంటరిగా "+2*b+" రోజులు తీసుకుంటారు. ")+(d===1?show("साथ में कितने दिन?","சேர்ந்து எத்தனை நாட்கள்?","కలిసి ఎన్ని రోజులు?"):show("2 दिन साथ काम करके A चला जाता है। B को और कितने दिन लगेंगे?","2 நாட்கள் சேர்ந்து செய்த பின் A விலகுகிறார். Bக்கு மேலும் எத்தனை நாட்கள் தேவை?","2 రోజులు కలిసి పని చేశాక A వెళ్తారు. Bకి ఇంకా ఎన్ని రోజులు కావాలి?"));
   value=d===1?a:2*b-6;steps=["1/"+b+" + 1/"+(2*b)+" = 3/"+(2*b)+" = 1/"+a,...(d===1?["1 ÷ (1/"+a+") = "+a]:["1 − 2/"+a+" = "+(a-2)+"/"+a,(a-2)+"/"+a+" × "+2*b+" = "+value])];
  }
 }else{
  const v=m*6;
  if(!d){text=v+" km/h × 3 h — "+show("दूरी कितनी है?","தொலைவு என்ன?","దూరం ఎంత?");value=v*3;unit="km";steps=["d = v × t",v+" × 3 = "+value+" km"]}
  else if(d===1){text=m*18+" km/h = ? m/s";value=m*5;unit="m/s";steps=["1 km/h = 1000/3600 m/s = 5/18 m/s",m*18+" × 5 ÷ 18 = "+value]}
  else{text=show("जाने की चाल "+v+" km/h और उसी रास्ते वापसी की "+v*2+" km/h है। औसत चाल?","செல்லும் வேகம் "+v+" km/h, அதே வழியில் திரும்பும் வேகம் "+v*2+" km/h. சராசரி வேகம்?","వెళ్లే వేగం "+v+" km/h, అదే దారిలో తిరిగివచ్చే వేగం "+v*2+" km/h. సగటు వేగం?");value=m*8;unit="km/h";steps=["2uv ÷ (u + v)","2 × "+v+" × "+v*2+" ÷ "+v*3+" = "+value]}
 }
 return {...question(t,d,text,value,steps,unit),locale:language};
}
function practiceSet(t,d,count=10,first=false){
 if(language==="en")return makeSet(t,d,count,first);
 const nums=shuffled(seq(32)),order=shuffled(seq(7,0));
 return seq(count,0).map(i=>localQuestion(t<0?order[i%7]:t,d<0?rand(0,2):d,nums[i]));
}
function reference(example){
 const t=data.topic,lesson=lessons[t];
 const cards=[localQuestion(t,0,4),localQuestion(t,1,7)];
 openModal(tr(topics[t].name)+" · "+tr(example?"Worked examples":"Formulas"),example?cards.map((q,i)=>'<div class="example"><div class="eyebrow">'+tr("Example")+" "+(i+1)+'</div><h3>'+q.text+'</h3>'+steps(q)+'</div>').join(""):'<div class="rule"><h3>'+tr(topics[t].subtitle)+'</h3><div class="equation">'+lesson[1]+'</div><p>'+loc(...lesson.slice(1))+'</p></div>'+btn("examples",tr("Worked examples"),"btn secondary"));
}
function practiceKey(){return (language==="en"?"":language)+data.topic+"-"+data.d}
addWords(`Quiz in progress|परीक्षा जारी है|தேர்வு நடைபெறுகிறது|పరీక్ష కొనసాగుతోంది
How many questions would you like to answer each day? Both practice and timed quizzes count.|प्रतिदिन कितने प्रश्न हल करना चाहते हैं? अभ्यास और परीक्षा दोनों गिने जाते हैं।|தினமும் எத்தனை கேள்விகள்? பயிற்சி, தேர்வு இரண்டும் கணக்கில் வரும்.|రోజుకు ఎన్ని ప్రశ్నలు? సాధన, పరీక్ష రెండూ లెక్కలోకి వస్తాయి.
Finish this quiz to leave the timer and review your answers. Unanswered questions will be unscored.|उत्तर देखने के लिए परीक्षा समाप्त करें। छोड़े गए प्रश्न नहीं गिने जाएँगे।|விடைகளைப் பார்க்கத் தேர்வை முடிக்கவும். விடாத கேள்விகள் கணக்கில் வராது.|జవాబులు చూడడానికి పరీక్ష ముగించండి. విడిచిన ప్రశ్నలు లెక్కలోకి రావు.
All questions answered. Submit your quiz to review the solutions.|सभी उत्तर दिए गए। हल देखने के लिए जमा करें।|எல்லாக் கேள்விகளுக்கும் பதிலளித்தீர்கள். தீர்வுகளைக் காணச் சமர்ப்பிக்கவும்.|అన్ని జవాబులు ఇచ్చారు. పరిష్కారాల కోసం సమర్పించండి.
Solution viewed · Unscored|हल देखा · अंक नहीं|தீர்வு பார்த்தது · மதிப்பெண் இல்லை|పరిష్కారం చూశారు · మార్కులు లేవు
Submit an answer to see your accuracy.|सटीकता जानने के लिए उत्तर दें।|துல்லியம் காண விடையளிக்கவும்.|ఖచ్చితత్వం కోసం జవాబు ఇవ్వండి.
Done|हो गया|முடிந்தது|పూర్తయింది
Install QuantKit|QuantKit इंस्टॉल करें|QuantKit நிறுவு|QuantKit ఇన్‌స్టాల్ చేయి
Move guest progress into this account?|अतिथि प्रगति खाते में ले जाएँ?|விருந்தினர் முன்னேற்றத்தைக் கணக்கிற்கு மாற்றவா?|అతిథి పురోగతిని ఖాతాకు మార్చాలా?
Daily goal reached! Great work.|दैनिक लक्ष्य पूरा हुआ!|தினசரி இலக்கை அடைந்தீர்கள்!|రోజువారీ లక్ష్యం చేరుకున్నారు!
Close|बंद करें|மூடு|మూసివేయి`);
