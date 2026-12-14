// Date matching is applied after the service, genre and format filters.
function matchForDate(a,k,keys){
 const exact=keys.indexOf(k)
 if(exact>=0)return {priority:exact,label:labels[k]}
 for(const code of keys){
  if(a.vibe?.includes(code))return {priority:3,label:labels[code]+' theme'}
 }
 return null
}
function tasteScore(a,f){
 const score=state.order?.[a.name]
 if(score!=null)return score
 if(f)return 0
 let result=state.order?14:7
 if(state.movieNight&&a.movie)result-=4
 if(state.preferTV&&!a.movie)result-=3
 return result
}
function sortPicks(rows,{recommend,seasonOn,unique,keys}){
 const best=new Map()
 for(const row of rows){
  row.match=seasonOn&&row.rank<90?matchForDate(row.a,row.k,keys):null
  const prior=best.get(row.i)
  if(!prior||(row.match?.priority??10)<(prior.match?.priority??10))best.set(row.i,row)
 }
 if(unique)rows=Array.from(best.values())
 if(!recommend)return rows
 const compare=(a,b)=>a.rank-b.rank||a.i-b.i
 rows.sort(compare)
 if(!seasonOn)return rows
 const highlighted=rows.filter(r=>r.match).sort((a,b)=>a.match.priority-b.match.priority||compare(a,b))
 if(!highlighted.length)return rows
 const regular=rows.filter(r=>!r.match)
 // Reserve two places in each of the first two rows, then one per five picks.
 // Keep quiz winners close to the front even when they are out of season.
 const result=[]
 let a=0,b=0
 while(a<highlighted.length||b<regular.length){
  const index=result.length
  const slot=index===0||index===3||index===5||index===8||(index>=10&&index%5===0)
  if(a<highlighted.length&&(slot||b===regular.length))result.push(highlighted[a++])
  else result.push(regular[b++])
 }
 return result
}

// Votes apply to the series. Watched status applies to a single episode or movie.
function feedbackProfile(){
 const profile=new Map()
 for(const a of catalog){
  const vote=state.votes[a.name]||((state.clicks[a.name]||0)>0?.12:0)+(a.eps.some(([,s,e])=>state.saved.includes(a.name+s+'-'+e))?.55:0)+(a.eps.some(([,s,e])=>state.watched.includes(a.name+s+'-'+e))?.22:0)
  if(!vote)continue
  for(const tag of a.tags||'')profile.set(tag,(profile.get(tag)||0)+vote)
 }
 return profile
}
function personalizedRank(a,profile){
 const vote=state.votes[a.name]
 if(vote===-1)return 150
 if(vote===1)return -15
 const rank=tasteScore(a,state.fav.includes(a.name))
 if(rank>=90)return rank
 const tags=Array.from(a.tags||'')
 const signal=tags.reduce((n,t)=>n+(profile.get(t)||0),0)/(tags.length||1)
 return rank-4*Math.tanh(signal/3)-Math.min(1,state.clicks[a.name]||0)*.3-((facts(a).gs||[]).some(g=>state.fine?.includes(g))?2:0)
}
function matchPercent(a,rank){
 if(rank>=90)return rank===150?5:15
 const mood=state.moods?.length&&!state.moods.includes('Surprise me')
 const fit=mood?(fitsMood(a,state.moods)?6:-32):0
 const format=state.movieNight?!!a.movie:state.preferTV?!a.movie:null
 const bonus=format===null?0:format?4:-4
 return Math.max(10,Math.min(99,Math.round(80-1.7*rank+fit+bonus)))
}
const thumbUp=icon('M7 10v11H3V10z M7 10l5-7q3 0 2 4l-1 3h6q3 0 2 3l-2 7q0 1-2 1H7')
function rateBar(a,key,j){
 const button=(action,label,content,active,target)=>'<button type=button data-feedback="'+action+'" data-index="'+j+'" aria-pressed="'+active+'" title="'+label+'" aria-label="'+label+' '+esc(target)+'">'+content+'</button>'
 return '<div class=rateBar>'+button('up','Like',thumbUp,state.votes[a.name]===1,a.name)+button('down','Dislike',thumbUp,state.votes[a.name]===-1,a.name)+button('seen','Already watched',state.watched.includes(key)?'✓ Seen':'Watched',state.watched.includes(key),a.name)+'</div><div class=sendBar><button data-feedback="recommend" data-index="'+j+'" aria-haspopup="dialog" aria-label="Recommend '+esc(a.name)+'">'+icon('M8 12L20 4M20 4L15 21L10 14L3 10L20 4Z')+(state.endorsed.includes(a.name)?'Recommended':'Recommend')+'</button></div>'
}
function showActivity(){
 const saved=$('myRecs')
 saved.replaceChildren()
 for(const name of state.endorsed){
  const a=catalog.find(item=>item.name===name)
  if(!a)continue
  const line=document.createElement('div'),label=document.createElement('span'),open=document.createElement('button')
  label.textContent=name;open.textContent='Share or edit'
  open.onclick=()=>recommendToFriend(a)
  line.append(label,open);saved.append(line)
 }
 if(!saved.children.length)saved.textContent='Choose Recommend on a title to share it or save it here.'
 const box=$('activityLog')
 box.replaceChildren()
 function entry(text,undo){
  const line=document.createElement('div'),label=document.createElement('span'),button=document.createElement('button')
  label.textContent=text;button.textContent='Undo';button.setAttribute('aria-label','Undo '+text)
  button.onclick=()=>{undo();paint();showActivity()}
  line.append(label,button);box.append(line)
 }
 for(const a of catalog){
  if(state.votes[a.name])entry((state.votes[a.name]===1?'Liked · ':'Disliked · ')+a.name,()=>delete state.votes[a.name])
  for(const [,s,e] of a.eps){
   const key=a.name+s+'-'+e
   if(state.watched.includes(key))entry('Watched · '+a.name+(a.movie?'':' · S'+s+' E'+e),()=>toggle(state.watched,key))
  }
 }
 if(!box.children.length)box.textContent='Your ratings and watched titles will appear here.'
 if(!$('activity').open)$('activity').showModal()
}

function recommendToFriend(a){
 const modal=$('sendPick'),note=$('sendNote'),status=$('sendStatus'),manual=$('manualCopy')
 const [url,provider]=destination(a,service(a))
 const link=/^https:\/\//.test(url)?url:''
 const saved=()=>state.endorsed.includes(a.name)
 function update(){
  $('keepPick').textContent=saved()?'✓ Recommended · Remove':'Add to my recommendations'
  $('keepPick').setAttribute('aria-pressed',saved())
 }
 function remember(){
  if(!saved()){
   state.endorsed.unshift(a.name)
   paint();update()
   if($('activity').open)showActivity()
  }
 }
 $('sendTitle').textContent=a.name
 $('sendMeta').textContent=(a.movie?'Movie · '+a.year:'TV series')+' · '+provider
 note.value='';status.textContent='';manual.hidden=true
 note.oninput=()=>{manual.hidden=true;status.textContent=''}
 const message=()=>['I recommend watching '+a.name+(a.movie?' ('+a.year+')':'')+'!',note.value.trim(),link?provider+' · '+link:''].filter(Boolean).join('\n')
 $('keepPick').onclick=()=>{
  if(saved()){
   toggle(state.endorsed,a.name);paint();update()
   if($('activity').open)showActivity()
   status.textContent='Removed from My activity.'
  }else{remember();status.textContent='Saved in My activity.'}
 }
 function fallback(text){
  manual.value=text;manual.hidden=false;manual.select()
  status.textContent='Copy the selected message to send it yourself.'
 }
 $('copyPick').onclick=async()=>{
  const text=message()
  try{await navigator.clipboard.writeText(text)}
  catch{fallback(text);return}
  remember();status.textContent='Copied! Paste it into a message to your friend.'
 }
 $('sharePick').hidden=typeof navigator.share!=='function'
 $('sharePick').onclick=async()=>{
  const text=message()
  try{await navigator.share({title:a.name,text})}
  catch(error){if(error.name!=='AbortError')fallback(text);return}
  remember();status.textContent='Saved in My activity.'
 }
 update();modal.showModal()
}
