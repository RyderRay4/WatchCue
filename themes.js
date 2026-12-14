const palettes={
 S:[145,'#003632','#119c61','#72ef94','clover'],
 E:[288,'#622596','#df8ace','#ffd6a6','egg'],
 A:[40,'#63216e','#ec6c47','#ffe96d','smile'],
 D:[171,'#073951','#0b9baf','#8fe79c','globe'],
 M:[337,'#6c164e','#e9689c','#ffb3c6','flower'],
 R:[213,'#082549','#3974ba','#82d6ff','tie'],
 Y:[45,'#13112c','#482576','#fede75','star'],
 H:[24,'#3b1329','#f06417','#ffb42f','bat'],
 V:[354,'#650722','#de163b','#ff8794','heart'],
 C:[258,'#25115d','#7566dc','#ffb298','snow'],
 W:[207,'#102952','#3e9ac6','#d4edff','snow'],
 N:[43,'#130f32','#695192','#ffcf7d','star'],
 P:[148,'#114847','#4cb7a2','#ffcab8','flower'],
 U:[188,'#00435f','#0caac2','#ffbb59','sun'],
 J:[225,'#131445','#3b59b8','#ff6468','stripe'],
 B:[36,'#442937','#cb7634','#ffda92','leaf'],
 F:[16,'#411835','#c85531','#ffad46','leaf'],
 T:[32,'#4b1b14','#c47128','#ffd182','leaf']
}
const symbols={
 clover:'<path d="M0 1Q4 12 -6 21" stroke="#92e47c" stroke-width="4" fill="none"/>'+[0,90,180,270].map(a=>'<path transform="rotate('+a+')" d="M0 1Q-16 -17 -6 -20Q-2 -21 0 -17Q3 -22 8 -19Q15 -14 0 1"/>').join(''),
 egg:'<path d="M0 -21C-12 -21 -24 14 -7 19Q0 22 7 19C24 14 12 -21 0 -21"/><path d="M-12 -5L-6 0L0 -5L6 0L12 -5M-13 7H13" fill="none" stroke="#fff9de" stroke-width="3"/>',
 globe:'<circle r="20" fill="#64caff"/><path d="M-17 -10Q-12 -19 -3 -18L-2 -12L-9 -4L-4 0L1 0L4 6L-5 17L-8 5L-14 2ZM18 -6L9 -13L4 -7L6 -3L12 -3L14 9L19 1Z" fill="#96ec7c"/>',
 smile:'<circle r="19" fill="#ffdb54"/><path d="M-12 -4Q-8 -9 -4 -4M8 -8V-3M-10 5Q0 18 11 3" fill="none" stroke="#4e2343" stroke-linecap="round" stroke-width="3"/>',
 tie:'<path d="M-8 -20H8L4 -12H-4ZM-4 -10H4L9 12L0 21L-9 12Z"/><path d="M-6 1L5 -5M-7 10L7 3" fill="none" stroke="#fff" stroke-width="3"/>',
 stripe:'<path d="M0 -21L5 -7L21 -6L9 4L13 20L0 11L-13 20L-9 4L-21 -6L-5 -7Z"/>',

 bat:'<path d="M-24 -7Q-11 -10 -4 -2L-3 -8L0 -5L4 -8L4 -2Q14 -10 24 -7Q16 -4 17 4Q9 0 8 7Q2 5 0 11Q-3 5 -9 7Q-9 1 -17 4Q-16 -4 -24 -7Z"/>',
 heart:'<path d="M0 19C-5 15 -22 4 -20 -8Q-15 -24 0 -12Q15 -24 20 -8C22 4 5 15 0 19"/>',
 star:'<path d="M0 -21Q2 -3 18 0Q3 2 0 21Q-3 3 -18 0Q-3 -2 0 -21"/>',
 leaf:'<path d="M-15 15Q-23 -12 17 -18Q23 19 -15 15M-20 20L9 -9" stroke="currentColor" stroke-width="2"/>',
 snow:'<g stroke="currentColor" stroke-width="2.4" fill="none">'+[0,60,120].map(a=>'<path transform="rotate('+a+')" d="M0 -20V20M-6 -16L0 -10L6 -16M-6 16L0 10L6 16"/>').join('')+'</g>',
 flower:Array.from({length:5},(_,i)=>'<ellipse transform="rotate('+i*72+')" cy="-10" rx="7" ry="10"/>').join('')+'<circle r="5" fill="#ffe193"/>',
 sun:'<circle r="11"/>'+Array.from({length:10},(_,i)=>'<path stroke="currentColor" stroke-width="3" transform="rotate('+i*36+')" d="M0 -14V-20"/>').join('')
}
function mark(shape,x,y,size,color,angle=0){
return '<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+size+')" color="'+color+'" fill="currentColor">'+symbols[shape]+'</g>'
}
function spooky(halloween=true){
let art='<path fill="#351121" d="M450 270Q650 123 790 183Q1020 62 1120 212V270Z"/><path fill="#190e1b" d="M420 270Q570 161 760 215Q908 104 1100 175V270Z"/>'
art+='<g fill="#170f1d" transform="translate(949 161) rotate(4)"><path d="M-40 8V-53H-53L-21 -92L-22 -113H-14V-91L12 -55V-76H5L24 -136L49 -76H42V8Z"/><path fill="#ffbf4f" d="M19 -86V-96Q23 -103 28 -96V-86ZM-29 -42H-20V-28H-29ZM-10 -42H-1V-28H-10ZM19 -52H29V-35H19ZM-24 0V-13Q-16 -24 -9 -13V0Z"/></g>'
for(let [x,y,k] of [[699,95,.6],[746,60,.95],[823,84,.7],[884,65,.52],[1054,82,.8],[1035,59,.48]])art+=mark('bat',x,y,k,'#201021',x%28-14)
if(halloween)for(let [x,y,k] of [[790,244,.62],[854,235,.92],[1050,227,1.22],[972,241,.75]]){
art+='<g transform="translate('+x+' '+y+') scale('+k+')"><path d="M0 -31Q0 -46 12 -47" stroke="#694328" stroke-width="9" fill="none"/><ellipse rx="48" ry="32" fill="#b83d10"/><ellipse rx="36" ry="35" fill="#ef5a0c"/><ellipse rx="21" ry="36" fill="#ff7719"/><path d="M-30 -4L-19 -20L-9 -4ZM9 -4L19 -20L30 -4ZM-30 6L-14 11L-12 6L0 12L11 7L15 11L30 6Q0 39 -30 6" fill="#ffec84"/></g>'
}
return art
}
function holidayScene(key){
const [h,top,mid,bottom,shape]=palettes[key],scene=$('scene')
seed=42
landscape(key==='W'||key==='C')
let svg=scene.innerHTML
for(let [old,val] of Object.entries({'#371769':top,'#7666dc':mid,'#c67587':mid,'#ffbd98':bottom,'#251953':'hsl('+h+' 54% 20%)','#59469e':'hsl('+h+' 48% 33%)','#170f39':'hsl('+h+' 60% 12%)','#100e2b':'hsl('+h+' 60% 9%)','#1b3966':'hsl('+h+' 55% 18%)','#9c91fa':'hsl('+h+' 75% 76%)','#9987ef':'hsl('+h+' 72% 76%)','#96b7ee':bottom}))svg=svg.replaceAll(old,val)
if(key==='h'){svg=svg.slice(0,svg.indexOf('<g fill='))+genreArt(key,bottom)
}else if(genreColors[key]&&key!=='r'){svg+=genreArt(key,bottom)
}else if(key==='H'){
svg=svg.slice(0,svg.indexOf('<g fill='))+spooky()
}else if(key==='V'||key==='r'){
svg=svg.replace('<circle cx="893" cy="75" r="36" fill="#fff6d9"></circle>',mark('heart',893,75,2.15,'#ffe2dc'))
for(let [x,y,k,c] of [[770,70,1.1,'#ff5369'],[1010,99,1.7,'#ff3955'],[1050,53,.8,'#ff94ae'],[832,126,.75,'#ff9eae'],[954,43,.62,'#fff0e3']]){
svg+='<path d="M'+x+' '+(y+k*17)+'q-15 23 0 43t-5 42" fill="none" stroke="#ffceda" opacity=".7"/>'+mark('heart',x,y,k,c)+mark('heart',x-8*k,y-7*k,k*.19,'#ffffff80')
}
}else if(key==='N'||key==='J'||key==='Y'){
for(let [x,y,r,c] of [[744,71,56,'#ffd37a'],[1001,85,63,'#ff707c'],[829,122,38,'#effaff']])for(let i=0;i<22;i++)svg+='<path transform="translate('+x+' '+y+') rotate('+i*360/22+')" stroke="'+c+'" stroke-linecap="round" stroke-width="2.5" d="M0 -12V-'+(r*.62+R()*12)+'m0 -6v-2"/>'
if(key!=='N')svg+=festival(key,shape,bottom)
}else if('SEADMR'.includes(key)){svg+=festival(key,shape,bottom)
}else if(key!=='C'&&key!=='W'){
for(let i=0;i<14;i++)svg+=mark(shape,635+R()*450,18+R()*214,.26+R()*.45,[bottom,'#ffcf83','#ffbccc'][i%3],R()*90)
}
scene.innerHTML=svg
}
let lastDay='',activeBurst
let currentScene='',lastGenre='mix'
function applyTheme(day,rows){
if(rows)lastGenre=topGenre(rows)
const key=state.seasonal?season(new Date(day+'T12:00:00'))[0]:lastGenre
const root=document.documentElement
if(key===currentScene&&(!state.seasonal||day===lastDay))return
const changed=currentScene!==key
currentScene=key
root.dataset.genre=state.seasonal?'':key

const [h,,,tint,shape]=palettes[key]
let animate=lastDay&&(changed||day!==lastDay)&&!state.reduceMotion&&!matchMedia('(prefers-reduced-motion: reduce)').matches
lastDay=day
document.documentElement.style.setProperty('--h',h)
document.documentElement.dataset.season=key
$('reduce').checked=!!state.reduceMotion
holidayScene(key)
weatherScene(key)
activeBurst?.remove()
for(const el of [$('scene'),$('head'),$('list')])el.getAnimations().forEach(a=>a.cancel())
if(!animate||!Element.prototype.animate)return
$('scene').animate([{clipPath:'circle(0% at 82% 32%)',opacity:.3},{clipPath:'circle(110% at 82% 32%)',opacity:1}],{duration:820,easing:'cubic-bezier(.19,.7,.22,1)'})
$('head').animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:480,easing:'ease-out'})
$('list').animate([{opacity:.15,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:480,easing:'ease-out'})
if(!state.seasonal)return
let layer=document.createElement('div');layer.id='burst';layer.setAttribute('aria-hidden','true');document.body.append(layer);activeBurst=layer
for(let i=0;i<26;i++){
let el=document.createElementNS('http://www.w3.org/2000/svg','svg'),x=Math.random()*100,size=14+Math.random()*29
el.setAttribute('viewBox','-25 -25 50 50');el.style.cssText='width:'+size+'px;height:'+size+'px;left:'+x+'%;opacity:0'
let c=key==='J'?['#ff445a','#fff','#598eff'][i%3]:key==='E'?['#ffd681','#e6affe','#ff95b9'][i%3]:key==='H'?'#ff9e3f':key==='V'?['#ff375e','#ffa5bf'][i%2]:shape==='snow'?'#fff':tint
el.innerHTML=mark(shape,0,0,1,c);layer.append(el)
let up=key==='V'||key==='H',wind=Math.random()*180-90
el.animate([{transform:'translate(0,'+(up?85:-5)+'vh) rotate(-20deg)',opacity:0},{opacity:.86,offset:.23},{opacity:.6,offset:.63},{transform:'translate('+wind+'px,'+(up?-8:83)+'vh) rotate('+(up?20:145)+'deg)',opacity:0}],{delay:Math.random()*290,duration:850+Math.random()*550,easing:'ease-out'})
}
setTimeout(()=>layer.remove(),1800)
}
$('reduce').onchange=()=>{state.reduceMotion=$('reduce').checked;localStorage.setItem('seasoncue1',JSON.stringify(state));if(state.reduceMotion)activeBurst?.remove();weatherScene(currentScene)}
function festival(key,shape,tint){
let art=''
if(key==='S'||key==='E'||key==='M'){
 if(key==='S')for(let i=0;i<6;i++)art+='<path d="M'+(599+i*10)+' 215a'+(246-i*10)+' '+(180-i*10)+' 0 0 1 '+(492-i*20)+' 0" fill="none" stroke="'+['#ff7770','#ffae51','#ffe45b','#87e995','#67c9ff','#b899ff'][i]+'" stroke-width="11" opacity=".87"/>'
 art+='<path d="M410 270Q750 103 1100 199V270" fill="#288367"/><path d="M540 270Q811 258 1100 157V270" fill="#164c45"/>'
 if(key==='E'){
 art+='<g fill="#fff6e5" transform="translate(924 195)"><ellipse cx="-19" cy="-43" rx="12" ry="44" transform="rotate(-9)"/><ellipse cx="19" cy="-43" rx="12" ry="44" transform="rotate(9)"/><ellipse rx="43" ry="36"/><circle r="4" cx="-15" cy="-5" fill="#472850"/><circle r="4" cx="15" cy="-5" fill="#472850"/><path d="M-6 4H6L0 10Z" fill="#ff91b9"/></g>'
 }
 for(let i=0;i<12;i++){
 let x=660+i*39,y=241-0.068*(x-670)+Math.sin(i*2)*11
 let color=key==='S'?['#71e37d','#b8f79c','#35c676'][i%3]:['#f6a2cb','#b59aff','#ffd979','#76deeb'][i%4]
 art+=mark(shape,x,y,.6+R()*.92,color,R()*50-25)
 }
}else if(key==='Y'){
 art+='<g transform="translate(894 104)"><circle r="77" fill="#151130" stroke="#ffdc85" stroke-width="5"/><circle r="68" fill="none" stroke="#f2ca78"/>'
 for(let i=0;i<12;i++)art+='<path d="M0 -63V-54" stroke="#ffe393" stroke-width="4" transform="rotate('+i*30+')"/>'
 art+='<path d="M-14 -39L0 0L-4 -52" stroke="#fff6cb" stroke-linecap="round" stroke-width="5" fill="none"/><circle r="5" fill="#ffc953"/></g>'
}else if(key==='J'){
 for(let i=0;i<3;i++)art+='<path d="M620 '+(214+i*11)+'Q735 '+(300+i*11)+' 850 '+(212+i*11)+'T1100 '+(204+i*11)+'" stroke="'+['#ff465e','#ffffff','#508aff'][i]+'" stroke-width="12" fill="none"/>'
 for(let i=0;i<7;i++)art+=mark('stripe',729+i*48,176+Math.cos(i*.9)*24,.45,'white')
}else{
 art+=mark(shape,886,101,3.1,tint,-8)
 for(let i=0;i<12;i++)art+=mark(key==='D'?'leaf':key==='R'?'star':shape,i<6?630+i*29:977+(i-6)*23,28+R()*185,.3+R()*.48,[tint,'#f7e98b','#b4f7e4'][i%3],R()*65)
}
return art
}

// Only the leading recommendations shape the scene. A single chosen mood
// wins over secondary genre tags on crossover titles.
function topGenre(rows){
 const preferred=Object.keys(genres).filter(t=>state.moods?.includes(genres[t]))
 const scores=new Map()
 rows.filter(row=>row.rank<90).slice(0,12).forEach(({a},index)=>{
  const tags=Array.from(a.tags||'').filter(t=>genreColors[t]&&(!preferred.length||preferred.includes(t)))
  for(const t of tags)scores.set(t,(scores.get(t)||0)+(12-index)/tags.length)
 })
 return [...scores].sort((a,b)=>b[1]-a[1])[0]?.[0]||preferred[0]||'mix'
}
const genreColors={
 d:[169,'#06282d','#0d6867','#e5c780','globe'],
 h:[352,'#140914','#711327','#ff6748','bat'],
 r:[336,'#541034','#cd3a73','#ffb79e','heart'],
 a:[204,'#071135','#173f99','#47edff','star'],
 m:[266,'#100b25','#493283','#ad94fa','star'],
 c:[40,'#642741','#dc6134','#ffd276','smile'],
 n:[186,'#302363','#078eae','#65faee','stripe'],
 f:[155,'#09283a','#246861','#9bfec6','star'],
 mix:[248,'#170d40','#5436aa','#ffb6d0','star']
}
Object.assign(palettes,genreColors)
function genreArt(key,tint){
 let svg=''
 if(key==='h'){
  svg+='<circle cx="907" cy="92" r="71" fill="#ff9876"/><circle cx="907" cy="92" r="86" fill="#ff624a" opacity=".16"/>'
  svg+=spooky(false)
  for(let y of [161,185,212])svg+='<path fill="#ffa6b8" opacity=".12" d="M540 '+y+'q130 -17 260 0t320 -12v23q-150 -13 -290 0t-290 -11"/>'
 }else if(key==='a'){
  svg+='<g transform="translate(916 83) rotate(-19)"><circle r="54" fill="#82f1ff"/><path d="M-50 -18Q30 12 54 -4A54 54 0 0 1 -50 -18" fill="#3281d9"/><ellipse rx="103" ry="14" fill="none" stroke="#c9fcff" stroke-width="5"/></g>'
  for(let i=0;i<9;i++)svg+='<path d="M'+(590+R()*490)+' '+(R()*108)+'l-87 36" stroke="#bcfaff" opacity=".5"/>'
 }else if(key==='m'){
  svg+='<path d="M832 270L975 82L996 94L1044 270" fill="#c8bafa" opacity=".32"/><path d="M921 270V95Q921 63 974 74" stroke="#100c26" stroke-width="7" fill="none"/><path d="M950 89Q975 41 1002 89" fill="#17102b"/><ellipse cx="976" cy="89" rx="26" ry="5" fill="#fff6cb"/>'
  for(let i=0;i<90;i++)svg+='<path d="M'+(500+R()*620)+' '+R()*260+'l-6 15" stroke="#fff" opacity=".36"/>'
 }else if(key==='c'){
  for(let i=0;i<34;i++)svg+='<rect x="-3" y="-7" width="6" height="14" rx="1" fill="'+['#ffe672','#ffadb3','#96f8fc'][i%3]+'" transform="translate('+(615+R()*470)+' '+(10+R()*199)+') rotate('+R()*180+')"/>'
  svg+=mark('smile',915,111,3.35,tint,-16)+mark('smile',1027,62,1.32,tint,18)+mark('smile',773,68,1.7,tint,10)
 }else if(key==='n'){
  for(let i=0;i<6;i++)svg+='<path d="M620 '+(207+i*12)+'Q811 '+(-175+i*15)+' 1060 '+(184+i*10)+'" fill="none" stroke="'+['#f15b95','#ffae56','#ffe572','#60f2be','#59caff','#b995ff'][i]+'" stroke-width="13"/>'
  for(const [x,y] of [[719,146],[1028,170]])svg+='<g transform="translate('+x+' '+y+')" fill="#fdf5fb"><rect x="-75" width="150" height="40" rx="20"/><circle cx="-33" r="24"/><circle r="36"/><circle cx="34" r="23"/></g>'
  svg+=mark('stripe',889,133,2.4,'#ffec66',12)
 }else if(key==='f'){
  for(let i=0;i<17;i++){
   const x=588+i*33,h=56+R()*130
   svg+='<path fill="'+(i%2?'#0b473d':'#092e34')+'" d="M'+x+' '+(270-h)+'l-30 '+h+'h60Z"/>'
  }
  for(let i=0;i<50;i++)svg+=mark('star',600+R()*500,48+R()*180,.1+R()*.4,'#fefbb9')
 }else{
  for(let i=0;i<16;i++)svg+=mark(palettes[key][4],650+R()*425,25+R()*160,.3+R()*.75,[tint,'#ff9ab6','#fff2b0'][i%3],R()*48-24)
 }
 return svg
}
