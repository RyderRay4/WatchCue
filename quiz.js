(()=>{
const groups=[
['d','What do you want to explore?', 'Documentary films','Documentary series'],
['h','What kind of horror sounds good?', 'Horror movies','Horror series'],
['a','What kind of adventure sounds best?', 'Superheroes & high stakes','Sci-fi mysteries'],
['c','What makes you laugh?', 'Comedy movies','Sitcoms & everyday chaos'],
['r','Which stories pull you in?', 'Romance & drama movies','Character-driven series'],
['n','What animation do you enjoy?', 'Animated adventures','Animated series'],
['m','What kind of suspense sounds good?', 'Spooky movies','Mystery & spooky series'],
['f','What kind of escape do you want?', 'Family movie night','Fantasy & family series']]
let paths=[]
function makePaths(){
return groups.map(([tag,question,left,right])=>{
let a=[],b=[]
catalog.forEach((t,i)=>{if(t.tags?.includes(tag)){
let first=tag==='a'?!t.tags.includes('m'):t.movie
;(first?a:b).push(i)}})
return [genres[tag],question,[[left,a],[right,b]]]})
}
const chosen=()=>branches.filter(b=>mood.includes(b[0]))
const q=$('quiz'),box=$('choices'),next=$('next')
let stage,subs,mood,likes,available,branches,picks
const names=ids=>ids.map(i=>catalog[i].name)
const matches=ids=>ids.filter(i=>available.includes(i))
let seasonalChoice,pace,discovery,answers,rounds,order
const short=[1,5,6,7,8,9,10,11]
const info=['Superhero action','Holiday romance','Small-town drama','Sci-fi mystery','Family drama','Workplace comedy','Ensemble comedy','Family comedy','Animated satire','Sci-fi comedy','Coming of age','Family sitcom']
function update(){
$('startQuiz').textContent=state.quizVersion===2?'✦ Retake the quiz':'✦ Find my picks'
$('quiznote').textContent='Your picks stay on this device.'
}
// Freeze the draw for this attempt so rerenders and Back preserve the answers.
let draw,previous,examples,tagOrder
const historyKey='watchcue-quiz-recent'
function rotate(){
 let history=[]
 try{history=JSON.parse(localStorage.getItem(historyKey)||'[]')}catch{}
 previous=new Set(Array.isArray(history)?history:[])
 draw=catalog.map(()=>Math.random())
 examples=new Set()
 tagOrder=new Map()
 for(const a of catalog)for(const tag of facts(a).gs||[])if(!tagOrder.has(tag))tagOrder.set(tag,Math.random())
}
function remember(ids){
 const recent=[...new Set([...names(ids),...previous])].slice(0,80)
 try{localStorage.setItem(historyKey,JSON.stringify(recent))}catch{}
}
function showExamples(){
 examples.clear()
 const requests=[]
 for(const [name,,routes] of chosen()){
  for(const [label,pool] of routes){
   const ids=matches(pool)
   if(ids.length)requests.push({name,label,ids,titles:[]})
  }
 }
 const tags=[...new Set(available.filter(i=>fitsMood(catalog[i],mood)).flatMap(i=>facts(catalog[i]).gs||[]))]
 .filter(tag=>!['Scripted','Animation',...mood].includes(tag))
 .sort((a,b)=>tagOrder.get(a)-tagOrder.get(b))
 for(const tag of tags){
  const ids=available.filter(i=>fitsMood(catalog[i],mood)&&facts(catalog[i]).gs?.includes(tag))
  if(ids.length>1)requests.push({label:tag,ids,titles:[]})
  if(requests.filter(r=>!r.name).length===6)break
 }
 // Give small categories first choice, then fill out a second pass.
 const bySize=requests.slice().sort((a,b)=>a.ids.length-b.ids.length)
 const priority=i=>draw[i]-(previous.has(catalog[i].name)?2:0)-(state.votes[catalog[i].name]===-1?4:0)
 for(let pass=0;pass<2;pass++)for(const r of bySize){
  let best
  for(const i of r.ids)if(!examples.has(i)&&(best===undefined||priority(i)>priority(best)))best=i
  if(best!==undefined){examples.add(best);r.titles.push(catalog[best].name)}
 }
 let last
 for(const {name,label,ids,titles} of requests){
  if(name!==last&&(mood.length>1||!name)){
   const h=document.createElement('div');h.className='group';h.textContent=name||'Explore more styles';box.append(h)
  }
  last=name
  choice(label,titles.join(' · ')||ids.length+' matching titles',likes.includes(label),()=>{toggle(likes,label);answers=[]})
 }
 remember([...examples])
}
function start(){
rotate()
paths=makePaths();seasonalChoice=state.timingAnswered?state.seasonal:null;stage=0;subs=[...state.services];mood=[...(state.moods||[])];likes=[];pace=state.pace??null;discovery=state.discovery??null;answers=[];render();q.showModal();q.scrollTop=0
}
function choice(label,note,selected,action,id){
const b=document.createElement('button')
b.innerHTML='<span class=caption>'+esc(label)+(note?'<small>'+esc(note)+'</small>':'')+'</span><b>'+(selected?'✓':'＋')+'</b>'
if(id!=null){
b.className='match'
let pic=document.createElement('span');pic.className='thumb'
let a=catalog[id],ep=a.eps.find(e=>e[0]===season(new Date($('date').value+'T12:00:00'))[0])||a.eps[0]
pic.innerHTML=posterMarkup(id,ep[1],ep[2],ep[4],true)
b.prepend(pic)
}
b.classList.toggle('active',selected);b.setAttribute('aria-pressed',selected)
b.onclick=()=>{let pos=[...box.children].indexOf(b);action();render();box.children[pos]?.focus({preventScroll:true})}
box.append(b);return b
}
function ranking(){
const routes=chosen().flatMap(b=>b[2])
const genre=routes.flatMap(r=>r[1]),favored=routes.filter(r=>likes.includes(r[0])).flatMap(r=>r[1])
let scores={},blocked=new Set(),seen=new Set(),wins=new Set()
for(let i of available){
let a=catalog[i],known=state.fav.includes(a.name)||state.saved.some(k=>k.startsWith(a.name))
let runtime=a.movie?3:duration(a)?(duration(a)<=30?0:1):short.includes(i)||a.tags?.includes('n')||a.tags?.includes('c')&&!a.tags?.includes('m')?0:1
scores[i]=((facts(a).gs||[]).some(x=>likes.includes(x))?5:0)+(favored.includes(i)?7:genre.includes(i)?4:0)+Math.min(2,chosen().filter(b=>b[2].some(r=>r[1].includes(i))).length)+(pace===runtime?4:0)+(discovery===0&&known||discovery===1&&!known?4:0)
}
for(let j=0;j<rounds;j++){
const keys=season(new Date($('date').value+'T12:00:00'))
const adjusted=i=>scores[i]+(seasonalChoice&&catalog[i].eps.some(ep=>matchForDate(catalog[i],ep[0],keys))?2:0)
const variety=i=>adjusted(i)+draw[i]*3-(examples.has(i)?5:0)-(previous.has(catalog[i].name)?4:0)-(state.votes[catalog[i].name]===-1?20:0)
let ids=available.filter(i=>fitsMood(catalog[i],mood)&&!seen.has(i)&&!blocked.has(i)).sort((a,b)=>variety(b)-variety(a))

if(ids.length<2)break
let pair=ids.slice(0,2)
let focus=chosen().filter(b=>b[0]!=='Surprise me')
if(focus.length>1){
let priority=focus[(j*2)%focus.length],alternate=focus[(j*2+1)%focus.length]
let first=ids.find(i=>priority[2].some(r=>r[1].includes(i)))??ids[0]
let second=ids.find(i=>i!==first&&alternate[2].some(r=>r[1].includes(i)))??ids.find(i=>i!==first)
pair=[first,second]
}
if(j===stage-6){
 remember([...seen,...pair,...examples])
 return pair
}
let answer=answers[j]
if(answer==null)break
pair.forEach(i=>seen.add(i))
for(let i of pair){
if(answer==='both'||i===answer){wins.add(i);scores[i]+=12
for(let other of available)if(!seen.has(other)&&Array.from(catalog[i].tags||'').some(t=>catalog[other].tags?.includes(t)))scores[other]+=2
}else{wins.delete(i);blocked.add(i);scores[i]-=answer===-1?25:12}
}
}
let sorted=available.slice().sort((a,b)=>scores[b]-scores[a])
remember([...seen,...examples])
picks=names(sorted.filter(i=>rounds?wins.has(i):favored.includes(i)).slice(0,rounds?rounds*2:3))
order=Object.fromEntries(sorted.map((i,n)=>[catalog[i].name,blocked.has(i)?100+n/1000:wins.has(i)?-10+n/100:20-scores[i]+n/1000]))
return []
}
function render(){
available=catalog.map((a,i)=>subs.includes(service(a))?i:-1).filter(i=>i>=0)
rounds=Math.min(5,Math.floor(available.filter(i=>fitsMood(catalog[i],mood)).length/2))
branches=paths.filter(path=>path[2].some(([,ids])=>matches(ids).length))
if(available.length)branches.push(['Surprise me','How should I mix things up?',[
['A little of everything',available],['Something new',available.filter(i=>!state.fav.includes(catalog[i].name))],['Familiar favorites',available.filter(i=>state.fav.includes(catalog[i].name))]]])
const last=6+rounds
box.replaceChildren();box.className=stage===0?'grid':stage===1?'moods':stage===2?'details':''
$('step').textContent='✦  Taste quiz   ·   '+(stage+1)+' of '+(last+1)
$('meter').max=last+1;$('meter').value=stage+1
$('back').style.visibility=stage?'visible':'hidden'
next.disabled=false;next.textContent=stage===last?'Save my picks':'Continue →'
function ask(title,hint){$('question').textContent=title;$('hint').textContent=hint}
if(stage===0){
ask('Where do you watch?','Select your services. Then pick between titles to shape your lineup.')
providers.forEach(p=>choice(p,'',subs.includes(p),()=>{toggle(subs,p);mood=[];likes=[];answers=[]}))
next.disabled=!subs.length
if(!available.length&&subs.length){$('hint').textContent='No shows are linked to those services yet. Add a series in My Picks or select another service.';next.textContent='Save services'}
}else if(stage===1){
mood=mood.filter(v=>branches.some(b=>b[0]===v))
ask('What are you in the mood for?', 'Pick as many categories as you like. I’ll mix them in your matchups.')
branches.forEach(([name,,routes])=>{
let ids=matches([...new Set(routes.flatMap(r=>r[1]))])
choice(name,name==='Surprise me'?'Explore all genres':ids.length+(ids.length===1?' title':' titles'),mood.includes(name),()=>{
likes=[];answers=[]
if(name==='Surprise me')mood=mood.includes(name)?[]:[name]
else{mood=mood.filter(x=>x!=='Surprise me');toggle(mood,name)}
})
})
next.disabled=!mood.length
}else if(stage===2){
ask(mood.length>1?'What sounds good in each genre?':chosen()[0][1],'Select any favorites. I’ll still include the other genres you picked.')
showExamples()
if(!likes.length)next.textContent='Keep my mix →'
}else if(stage===3){
ask('How much time do you have?','Choose a format to prioritize. Episode lengths are estimates.')
;['A quick watch · about 20 minutes','A longer episode · 40 minutes or more','Any length','A movie night'].forEach((v,i)=>choice(v,'',pace===i,()=>{if(pace!==i)answers=[];pace=i}))
next.disabled=pace===null
}else if(stage===4){
ask('Old favorites or a new obsession?',rounds?'This helps choose your first matchup.':'I’ll use this to sort your recommendations.')
;['Revisit shows I’ve saved or liked','Find something different','A mix of both'].forEach((v,i)=>choice(v,'',discovery===i,()=>{if(discovery!==i)answers=[];discovery=i}))
next.disabled=discovery===null
}else if(stage===5){
ask('Should the season influence your picks?', 'Your genres come first. You can change this anytime with the Seasonal picks switch.')
choice('Yes, match the season','Use holiday backgrounds and boost seasonal matches.',seasonalChoice===true,()=>{if(!seasonalChoice)answers=[];seasonalChoice=true})
choice('No, use my taste year-round','Use my genres for the background and ignore the date for picks.',seasonalChoice===false,()=>{if(seasonalChoice!==false)answers=[];seasonalChoice=false})
next.disabled=seasonalChoice===null
}else if(stage<last){
let j=stage-6,pair=ranking()
box.className='duel'
ask('Which would you rather watch?', 'Round '+(j+1)+' of '+rounds+'  ·  Choose one, both, or neither.')
function vote(i){if(answers[j]!==i)answers=answers.slice(0,j).concat(i)}
for(let i of pair)choice(catalog[i].name,(catalog[i].movie?'Movie · '+catalog[i].year:info[i]||'TV series')+' · '+service(catalog[i]),answers[j]===i||answers[j]==='both',()=>vote(i),i)
choice('Both','',answers[j]==='both',()=>vote('both')).classList.add('both')
choice('Neither','',answers[j]===-1,()=>vote(-1)).classList.add('neither')
next.disabled=answers[j]==null
if(j===rounds-1)next.textContent='See my lineup →'
}else{
ranking()
ask('Your lineup is ready', (mood.join(' · ')||'All genres')+' — '+(seasonalChoice?'seasonal matches get a boost.':'the date won’t affect your picks.'))
box.innerHTML='<div class=review><strong>Watching on</strong><p>'+esc(subs.join(' · '))+'</p><strong>Top picks</strong><p>'+esc(picks.join(' · ')||'No new favorites')+'</p></div><small>Your bookmarks and existing manual favorites stay saved.</small>'
}
}
function save(){
if(seasonalChoice!==null){state.seasonal=seasonalChoice;state.timingAnswered=true}
state.pace=pace;state.discovery=discovery;state.fine=likes;state.movieNight=pace===3;state.preferTV=pace===0||pace===1;state.moods=mood;state.services=subs;state.quizDone=true;state.seenQuiz=true;state.quizVersion=2;state.order=order
state.fav=state.fav.filter(n=>!(state.autoFav||[]).includes(n))
state.autoFav=picks.filter(n=>!state.fav.includes(n))
state.fav.push(...state.autoFav);state.taste=picks
savedOnly=false;browsing=false;filters();paint();update();q.close()
}
next.onclick=()=>{
if(!available.length){picks=[];order={};save();$('prefs').click();return}
if(stage===6+rounds){save();return}
stage++;render();q.scrollTop=0;$('question').focus({preventScroll:true})
}
$('back').onclick=()=>{if(stage)stage--;render();q.scrollTop=0}
$('skip').onclick=()=>q.close()
q.onclose=()=>{state.seenQuiz=true;state.seenNight=true;localStorage.setItem('seasoncue1',JSON.stringify(state))}
$('startQuiz').onclick=start
$('again').onclick=()=>{$('panel').close();start()}
update()
if(!state.seenNight)start()
})()
