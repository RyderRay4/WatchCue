const screenBox=$('screen'),studio=$('studio'),stack=[]
let currentPage,episodeDB
const btn=(id,text,cls='')=>'<button id="'+id+'" class="'+cls+'">'+text+'</button>'
const ext=(url,title)=>'<a class="out" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(title)+'</a>'
const field=(id,label,vals)=>'<label>'+label+'<select id="'+id+'">'+options(vals)+'</select></label>'
const nameOf=a=>esc(a.name)
const indexOf=a=>catalog.indexOf(a)
function view(title,body,back){
 if(back&&currentPage)stack.push(currentPage)
 currentPage=typeof back==='function'?back:null
 $('prevView').hidden=!stack.length
 screenBox.innerHTML='<h2 id="viewTitle">'+esc(title)+'</h2>'+body
 studio.setAttribute('aria-labelledby','viewTitle')
 if(!studio.open)studio.showModal()
 studio.scrollTop=0
}
studio.onclose=()=>{stack.length=0;currentPage=null;screenBox.replaceChildren()}
$('prevView').onclick=()=>{currentPage=null;stack.pop()?.()}
$('exitView').onclick=()=>studio.close()
$('list').onkeydown=e=>{if(e.target.matches('.thumb')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}}
function rowFor(a,ep=a.eps[0]){
 const [k,s,e,title]=ep
 return {a,k,s,e,title,i:indexOf(a),key:a.name+s+'-'+e}
}
function infoLine(a){
 let m=facts(a)
 return [a.movie?'Movie':'Series',a.year||m.year,m.rating,m.mins&&m.mins+' min'+(a.movie?'':' / ep'),service(a)==='Other'?'Check availability':service(a)].filter(Boolean).join(' · ')
}
function card(a,note=''){
 return '<button class="mini" data-open="'+indexOf(a)+'"><div class=thumb>'+posterMarkup(indexOf(a),0,0,null,true)+'</div><strong>'+nameOf(a)+'</strong><small>'+esc(note||infoLine(a))+'</small></button>'
}
function bindCards(){
 screenBox.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openTitle(rowFor(catalog[b.dataset.open])))
}
function whyPick(a){
 let reasons=[]
 if(state.votes[a.name]===1)reasons.push('You liked this title')
 if(state.votes[a.name]===-1)reasons.push('Lower priority because you disliked it')
 if(state.fav.includes(a.name))reasons.push('One of your favorites')
 const moods=Array.from(a.tags||'').map(g=>genres[g]).filter(v=>state.moods?.includes(v))
 if(moods.length)reasons.push('Matches '+moods.join(' and ').toLowerCase())
 const other=catalog.find(b=>b!==a&&state.votes[b.name]===1&&related(a,b).score>=2)
 if(other)reasons.push('Shares '+related(a,other).why+' with '+other.name)
 if(state.services.includes(service(a))&&service(a)!=='Other')reasons.push('Listed on your '+service(a)+' service')
 if(state.seasonal&&a.eps.some(([k])=>matchForDate(a,k,season(new Date($('date').value+'T12:00:00')))))reasons.push('Fits the selected season')
 return reasons.join('. ')||'A discovery from the wider catalog. Rate titles to refine your picks'
}
function openTitle(row,reveal=false){
 const {a,i,s,e,key,title}=row,m=facts(a),[url,label]=destination(a,service(a))
 state.clicks[a.name]=Math.min(99,(state.clicks[a.name]||0)+1);persist()
 const score=matchPercent(a,personalizedRank(a,feedbackProfile()))
 const near=catalog.filter(b=>b!==a&&state.votes[b.name]!==-1).map(b=>({b,...related(a,b)})).filter(x=>x.score).sort((x,y)=>y.score-x.score).slice(0,4)
 const trailer='https://www.youtube.com/results?search_query='+encodeURIComponent(a.name+' '+(a.year||m.year||'')+' official trailer '+(a.movie?'movie':'series'))
 const poster=artwork[a.name]?.file
 view(reveal?'Tonight’s pick':a.name,'<div class="detail '+(reveal?'reveal':'')+'"><div class=thumb>'+posterMarkup(i,s,e,null,true)+'</div><div>'+(reveal?'<h2>'+nameOf(a)+'</h2>':'')+'<strong class=fitScore>'+score+'% taste match</strong><p>'+esc(infoLine(a))+'</p><p>'+esc((m.gs||Array.from(a.tags||'').map(t=>genres[t])).join(' · '))+'</p>'+(a.movie?'':'<b>S'+s+' E'+e+' · '+esc(title)+'</b>')+'<p id=plot>'+esc(m.plot||'')+'</p><small id=credits>'+esc([m.director?.length?'Directed by '+m.director.join(', '):'',m.cast?.join(', '),m.network?'Original network · '+m.network:''].filter(Boolean).join(' · '))+'</small></div></div><div class=actions>'+ext(url,label)+btn('mark','Save')+btn('follow','Follow')+btn('preview','▶ Trailer')+btn('give','Recommend')+(reveal?btn('reroll','Pick again'):'')+'</div><div id=video></div><h3>Why this pick?</h3><p>'+esc(whyPick(a))+'.</p><div id=community></div><div id=episodePane></div><h3>Similar titles</h3><div class=strip>'+near.map(x=>card(x.b,x.why)).join('')+'</div>'+ (m.site?ext(m.site,'Episode data · TVmaze'):''),
 ()=>openTitle(row,reveal))
 if(poster&&/^art\/\d+.webp$/.test(poster))screenBox.querySelector('.detail').style.setProperty('--poster','url('+poster+')')
 const refresh=()=>{$('mark').textContent=state.saved.includes(key)?'✓ Saved':'Save';$('follow').textContent=state.follow.includes(a.name)?'✓ Following':'Follow'}
 refresh()
 $('mark').onclick=()=>{toggle(state.saved,key);logAction(a,'bookmark');paint();refresh()}
 $('follow').onclick=()=>{toggle(state.follow,a.name);persist();refresh()}
 $('give').onclick=()=>recommendToFriend(a)
 if(reveal)$('reroll').onclick=()=>{currentPage=null;drawPick()}
 $('preview').onclick=async()=>{
  const box=$('video');box.innerHTML=ext(trailer,'Find official trailers on YouTube')
  let src=m.apple
  if(!src&&m.net){
   try{src=(await server('trailer?id='+m.net)).url}catch{}
  }
  if(m.net&&directLinks[a.name])box.append(document.createTextNode(' '),Object.assign(document.createElement('a'),{href:directLinks[a.name],target:'_blank',rel:'noopener',textContent:'Open Netflix'}))
  if(src&&/^https:\/\/[\w.-]+\.(apple\.com|nflxso\.net)\//.test(src)){
   const player=document.createElement('video');player.controls=true;player.playsInline=true;player.src=src
   player.onerror=()=>player.remove();box.prepend(player)
  }
 }
 bindCards();community(a)
 if(!a.movie){
  showEpisodes(row)
  const credits=$('credits'),plot=$('plot'),maze=a.id||m.maze
  if(maze&&!m.cast?.length)api('shows/'+maze+'/cast').then(people=>{if(credits.isConnected)credits.textContent=[credits.textContent,...people.slice(0,5).map(x=>x.person.name)].filter(Boolean).join(' · ')}).catch(()=>{})
  if(!m.plot&&maze)api('shows/'+maze).then(x=>{if(plot.isConnected)plot.textContent=(x.summary||'').replace(/<[^>]+>/g,'')}).catch(()=>{})
 }
}
async function showEpisodes(row){
 const {a}=row,target=$('episodePane'),id=a.id||facts(a).maze
 function build(es){
  if(!target.isConnected)return
  const seasons=[...new Set(es.map(x=>x[0]))].sort((a,b)=>a-b)
  target.innerHTML='<h3>Episodes</h3>'+field('seasonChoice','Season',seasons)+'<div class=epList></div>'
  const selector=$('seasonChoice'),list=target.querySelector('.epList')
  selector.value=String(row.s)
  const render=()=>{
   list.replaceChildren()
   es.filter(x=>x[0]==selector.value).forEach(([s,e,t,minutes,date])=>{
    const k=a.name+s+'-'+e,b=document.createElement('button')
    b.textContent=(state.watched.includes(k)?'✓ ':'')+e+' · '+t+(minutes?' · '+minutes+' min':'')+(date?' · '+date:'')
    b.title='Toggle watched';b.setAttribute('aria-pressed',state.watched.includes(k))
    b.onclick=()=>{toggle(state.watched,k);logAction(a,'seen');paint();render()}
    list.append(b)
   })
  }
  selector.onchange=render;render()
 }
 const local=a.eps.map(x=>x.slice(1,4));build(local)
 try{
  episodeDB??=await fetch('episodes.json').then(r=>r.json())
  let es=episodeDB[id]
  if(!es&&id)es=(await api('shows/'+id+'/episodes')).filter(x=>x.number).map(x=>[x.season,x.number,x.name,x.runtime,x.airdate])
  if(es?.length)build(es.concat(local.filter(x=>!es.some(y=>y[0]===x[0]&&y[1]===x[1]))))
 }catch{}
}
function criteria(group=false){
 return '<div class=fields>'+field('kind','Format',['Either','Movies','TV shows'])+field('where','Service',['My services','All listings',...providers])+field('length','Time available',['Any length','25 min','45 min','60 min','90 min','120 min','180 min'])+(group?'':field('moodPick','Genre',['My genres','All genres',...Object.values(genres)])+field('known','Familiarity',['Either','New to me','Familiar']))+'</div>'
}
function pool(group=false){
 const profile=feedbackProfile(),key=season(new Date($('date').value+'T12:00:00'))
 return catalog.flatMap(a=>{
  const pr=service(a),w=$('where').value,limit=parseInt($('length').value),format=$('kind').value
  if(w==='My services'?!state.services.includes(pr):w!=='All listings'&&w!==pr)return []
  if(limit&&(!duration(a)||duration(a)>limit)||format!=='Either'&&a.movie!==(format==='Movies'))return []
  if(!group){
   let m=$('moodPick').value
   if(!fitsMood(a,m==='My genres'?state.moods:m==='All genres'?[]:[m])||state.votes[a.name]===-1)return []
   const known=state.fav.includes(a.name)||state.votes[a.name]||a.eps.some(([,s,e])=>[...state.saved,...state.watched].includes(a.name+s+'-'+e))
   if($('known').value!=='Either'&&!!known!==($('known').value==='Familiar'))return []
  }
  const eps=a.eps.filter(([,s,e])=>group||$('known').value==='Familiar'||!state.watched.includes(a.name+s+'-'+e))
  if(!eps.length)return []
  const match=state.seasonal&&eps.find(([k])=>matchForDate(a,k,key))
  return [{...rowFor(a,match||eps[0]),rank:personalizedRank(a,profile)-(match?2:0)}]
 })
}
let picks=[]
function drawPick(){
 if(!picks.length){currentPage=null;picker();return}
 const ix=Math.floor(Math.random()**2*Math.min(24,picks.length))
 openTitle(picks.splice(ix,1)[0],true)
}
function picker(){
 view('Pick for me',criteria()+'<p>Time limits use known runtimes only. Familiar includes saved or watched titles.</p>'+btn('draw','Reveal my pick','primary')+'<p id=drawNote></p>',picker)
 $('draw').onclick=()=>{picks=pool().filter(x=>x.rank<90).sort((a,b)=>a.rank-b.rank);if(picks.length)drawPick();else $('drawNote').textContent='No matching titles. Try All listings or a longer time.'}
}
$('randomPick').onclick=picker
function groupScore(a,people){
 const fits=people.map(p=>p.tags.some(t=>a.tags.includes(t))?1:0)
 return Math.round(100*(fits.reduce((x,y)=>x+y,0)/fits.length*.8+Math.min(...fits)*.2))
}
function party(){
 let people=[]
 view('Group night',criteria(true)+'<p>Choose filters together, then pass the device around. Each person gets an equal vote.</p><div id=members></div><form id=guest><input id=nickname maxlength=22 placeholder="First name or nickname" required><div class=actions>'+Object.entries(genres).map(([t,g])=>'<label class=chip><input type=checkbox value="'+t+'"> '+g+'</label>').join('')+'</div><button>Add person</button></form><p id=groupNote></p><div class=actions>'+btn('ballot','Start voting','primary')+'<span hidden>'+btn('room','Create private room')+btn('joinRoom','Join by code')+'</span>'+'</div><div id=roomInfo></div>')
 $('guest').onsubmit=e=>{
  e.preventDefault()
  const tags=[...$('guest').querySelectorAll(':checked')].map(x=>x.value),name=$('nickname').value.trim()
  if(!tags.length||!name){$('groupNote').textContent='Add a nickname and at least one genre.';return}
  people.push({tags,name});$('guest').reset();$('groupNote').textContent=''
  const refresh=()=>{$('members').innerHTML=people.map((p,i)=>btn('person'+i,esc(p.name)+' ×')).join('');people.forEach((p,i)=>$('person'+i).onclick=()=>{people.splice(i,1);refresh()})}
  refresh()
 }
 function candidates(){
  return pool(true).map(r=>({...r,fit:groupScore(r.a,people)})).filter(r=>r.fit).sort((x,y)=>y.fit-x.fit).slice(0,6)
 }
 $('ballot').onclick=()=>{
  if(people.length<2){$('groupNote').textContent='Add at least two people.';return}
  const rows=candidates()
  if(!rows.length){$('groupNote').textContent='Try All listings or loosen your filters.';return}
  let ballots=[]
  function turn(){
   const p=people[ballots.length]
   votePage(p.name,rows,votes=>{ballots.push(votes);if(ballots.length===people.length)results(rows,ballots);else turn()})
  }
  turn()
 }
 $('room').onclick=async()=>{
  const rows=people.length?candidates():pool(true).sort((a,b)=>a.rank-b.rank).slice(0,6)
  if(!rows.length){$('groupNote').textContent='No titles match.';return}
  try{const r=await server('rooms',{items:rows.map(r=>r.a.name)});loadRoom(r.code)}catch{$('groupNote').textContent='Rooms require a connected account. Use shared-device voting here.'}
 }
 $('joinRoom').onclick=()=>{const id=prompt('Private room code');if(id)loadRoom(id.trim())}
}
$('party').onclick=party
function votePage(person,rows,done){
 view(person+' · Vote',rows.map(({a,fit},i)=>'<div class=ballot><div class=thumb>'+posterMarkup(indexOf(a),0,0,null,true)+'</div><div><b>'+nameOf(a)+'</b><br><small>'+esc(infoLine(a))+(fit?' · '+fit+'% genre fit':'')+'</small>'+field('v'+i,'',['Maybe','Yes','No'])+'</div></div>').join('')+btn('cast','Submit votes','primary')+'<p id=voteNote></p>')
 $('cast').onclick=()=>done(rows.map((_,i)=>({Maybe:1,Yes:2,No:0}[$('v'+i).value])))
}
function results(rows,ballots){
 const sorted=rows.map(({a},i)=>({a,score:Math.round(50*ballots.reduce((n,b)=>n+b[i],0)/ballots.length),veto:ballots.some(b=>b[i]===0)})).sort((a,b)=>Number(a.veto)-Number(b.veto)||b.score-a.score)
 const top=sorted.filter(r=>!r.veto&&r.score===sorted[0].score)
 view('Group results','<p>'+ballots.length+' ballots · Yes earns full points, Maybe earns half. A No rules a title out of the final draw.</p>'+(top.length?btn('winner','Reveal the winner','primary'):'Everyone vetoed at least one option and no title cleared the vote. Try another round.')+'<div class=strip>'+sorted.map(r=>card(r.a,r.score+'% · '+(r.veto?'Vetoed':r.score===100?'Unanimous':'Group vote'))).join('')+'</div>',()=>results(rows,ballots))
 bindCards()
 if(top.length)$('winner').onclick=()=>{picks=top.map(x=>rowFor(x.a));drawPick()}
}
async function loadRoom(code){
 try{
  const data=await server('room?code='+encodeURIComponent(code)),rows=data.items.map(n=>rowFor(catalog.find(a=>a.name===n)))
  view('Private room','<p>Share this code only with invited WatchCue members. Rooms close after 24 hours.</p><h2>'+esc(code)+'</h2><p>'+data.votes.length+' ballots submitted</p><div class=actions>'+btn('roomVote','Vote or update')+btn('refreshRoom','Refresh')+btn('tally','See results')+'</div>')
  $('refreshRoom').onclick=()=>loadRoom(code);$('tally').disabled=!data.votes.length;$('tally').onclick=()=>results(rows,data.votes)
  $('roomVote').onclick=()=>votePage('Your turn',rows,async votes=>{try{await server('room',{code,votes});loadRoom(code)}catch{$('voteNote').textContent='Unable to record votes.'}})
 }catch{if($('groupNote'))$('groupNote').textContent='Room unavailable. Check the code and account access.'}
}
async function server(){throw Error('Local edition')}
async function community(a){
 const box=$('community')
 try{
 const d=await server('rating?title='+encodeURIComponent(a.name))
 if(!box.isConnected)return
 box.innerHTML='<h3>Community</h3><p>'+(d.total>=3?Math.round(100*d.yes/d.total)+'% recommend · '+d.yes+' recommendations · '+(d.stars/d.total).toFixed(1)+'/5 from '+d.total+' viewers':'Community totals appear after three ratings.')+'</p><div class=actions>'+field('stars','Rate',['5','4','3','2','1'])+field('recVote','Recommend?',['Yes','No'])+btn('publishRating','Submit rating')+'</div><small id=rNote>Only aggregate ratings are shown. You can update your vote.</small>'
 if(d.mine){$('stars').value=d.mine.stars;$('recVote').value=d.mine.yes?'Yes':'No'}
 $('publishRating').onclick=async()=>{try{await server('rating',{title:a.name,stars:+$('stars').value,yes:+($('recVote').value==='Yes')});await community(a);if($('rNote'))$('rNote').textContent='Vote recorded.'}catch{if($('rNote'))$('rNote').textContent='Unable to submit.'}}
 }catch{}
}
async function trends(){
 view('Trending now','<div id=trendList>Checking the US movie chart…</div>',trends)
 const box=$('trendList')
 let feed
 try{const {feed:live}=await fetch('https://itunes.apple.com/us/rss/topmovies/limit=100/json',{signal:AbortSignal.timeout(4000)}).then(r=>r.json());feed={names:live.entry.map(x=>x['im:name'].label),date:live.updated.label}}catch{feed=await fetch('chart.json').then(r=>r.json())}
 const movies=feed.names.map((name,i)=>({a:catalog.find(a=>a.movie&&a.name===name),pos:i+1})).filter(x=>x.a).slice(0,24)
 box.innerHTML='<p>Apple US top movies · '+esc(feed.date.slice(0,10))+' · Available catalog matches</p><div class=strip>'+movies.map(x=>card(x.a,'#'+x.pos+' on the chart')).join('')+'</div><div id=leaders></div>'
 bindCards()
 try{const list=await server('popular');if(!box.isConnected||!list.length)return
 $('leaders').innerHTML='<h3>Community favorites · Last 30 days</h3><div class=strip>'+list.map(x=>{let a=catalog.find(t=>t.name===x.title);return a?card(a,x.n+' recommendations'):''}).join('')+'</div>';bindCards()}catch{}
}
$('charts').onclick=trends
async function upcoming(){
 const following=catalog.filter(a=>state.follow.includes(a.name))
 view('Coming up','<h3>Following</h3><div class=strip>'+(following.map(a=>card(a)).join('')||'Follow titles from their details page.')+'</div><h3>Scheduled TV premieres</h3><div id=upList>Checking TVmaze…</div>',upcoming)
 bindCards()
 const box=$('upList'),dates=Array.from({length:7},(_,i)=>{let d=new Date();d.setDate(d.getDate()+i);return iso(d)})
 const backup=await fetch('./airdates.json').then(r=>r.json()).catch(()=>({}))
 const responses=await Promise.allSettled(dates.map(day=>backup[day]||api('schedule?country=US&date='+day)))
 const found=responses.flatMap(r=>r.value||[]).filter(e=>e.show&&(e.number===1||state.follow.includes(e.show.name)))
 box.innerHTML=found.map(e=>{
  const a=catalog.find(t=>!t.movie&&t.name===e.show.name)
  const days=dates.indexOf(e.airdate)
  return '<p>'+(a?'<button data-open="'+indexOf(a)+'">'+nameOf(a)+'</button>':ext(e.url,e.show.name))+' · S'+e.season+' E'+e.number+' · '+esc(e.airdate)+' · '+(days?'In '+days+' days':'Today')+' · '+esc(e.show.network?.name||'TVmaze')+'</p>'
 }).join('')||'No confirmed listings available right now.'
 box.innerHTML+='<p>US broadcast schedule for the next seven days. Dates may change.</p>'+ext('https://www.tvmaze.com/schedule','Full TV schedule')+' '+ext('https://www.imdb.com/calendar/','Upcoming movie calendar')
 bindCards()
}
$('nextUp').onclick=upcoming
function profile(){
 const values=Object.values(state.votes),liked=catalog.filter(a=>state.votes[a.name]===1||state.fav.includes(a.name))
 view('My profile','<div class=metrics>'+[[state.watched.length,'Watched'],[state.saved.length,'Saved'],[values.filter(x=>x===1).length,'Liked'],[values.filter(x=>x===-1).length,'Disliked']].map(([v,l])=>'<div><b>'+v+'</b>'+l+'</div>').join('')+'</div><div class=actions>'+btn('editMe','Edit picks')+btn('logMe','My activity')+btn('clearTaste','Reset quiz')+'</div><h3>Taste & activity</h3>'+field('period','Show',['Likes and favorites','Last 7 days','Last 30 days','Previous 30 days'])+'<div id=bars></div><p id=insight></p><h3>Move your profile</h3><p>Keep the backup private. It includes viewing activity and preferences. Importing replaces this browser’s picks.</p><div class=actions>'+btn('backup','Export file')+btn('restore','Import file')+'<input type=file accept=".json" id=upload hidden></div><div id=account></div><p id=syncNote role=status></p>')
 $('editMe').onclick=()=>{studio.close();$('prefs').click()}
 $('logMe').onclick=()=>{studio.close();showActivity()}
 $('clearTaste').onclick=()=>{
 if(!confirm('Reset quiz preferences? Manual favorites and ratings will stay.'))return
 state.fav=state.fav.filter(x=>!state.autoFav?.includes(x))
 for(let k of ['order','moods','autoFav','taste','movieNight','preferTV','quizDone','fine','discovery','pace'])delete state[k]
 paint();studio.close();$('startQuiz').click()
 }
 $('period').onchange=()=>{
 const n=$('period').selectedIndex,from=[0,0,0,30][n],until=[0,7,30,60][n]
 const titles=n?state.log.filter(x=>{let age=(Date.now()-x.time)/86400000;return age>=from&&age<until}).map(x=>catalog.find(a=>a.name===x.name)).filter(Boolean):liked
 const chart=entries=>entries.filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(([label,count])=>'<div class=stat>'+esc(label)+'<meter max="'+titles.length+'" value="'+count+'"></meter>'+count+'</div>').join('')
 $('bars').innerHTML=chart(Object.entries(genres).map(([k,g])=>[g,titles.filter(a=>a.tags?.includes(k)).length]))+'<h3>Services</h3>'+chart(providers.map(p=>[p,titles.filter(a=>service(a)===p).length]))
 $('insight').textContent=titles.length?(n?'Based on recent actions, including changes to ratings.':'Based on likes and favorite titles.'):'No recorded activity in this range.'
 }
 $('period').onchange()
 $('backup').onclick=()=>{
 const a=document.createElement('a');a.download='WatchCue-profile.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
 $('restore').onclick=()=>$('upload').click()
 $('upload').onchange=async()=>{
 try{const file=$('upload').files[0];if(file.size>1500000)throw Error();restore(JSON.parse(await file.text()))}catch{$('syncNote').textContent='Cannot read that WatchCue backup.'}
 }
 accountPanel()
}
$('stats').onclick=profile
function restore(data,version=0){
 const strings=v=>Array.isArray(v)&&v.every(x=>typeof x==='string')
 if(!data||typeof data!=='object'||!['watched','services','saved','fav','endorsed'].every(k=>strings(data[k]))||!data.mapping||!data.votes||!Array.isArray(data.extra)||data.extra.some(x=>!Array.isArray(x.eps)||x.eps.some(ep=>!Array.isArray(ep))))throw Error()
 for(const k of ['moods','fine','autoFav','follow','taste'])if(data[k]!=null&&!strings(data[k]))throw Error()
 if(data.log!=null&&!Array.isArray(data.log))throw Error()
 if(!data.services.every(p=>providers.includes(p))||!Object.values(data.mapping).every(p=>providers.includes(p)))throw Error()
 if(data.extra.some(x=>typeof x.name!=='string'||!Number.isInteger(x.id)||x.eps.some(ep=>!Number.isInteger(ep[1])||!Number.isInteger(ep[2])||typeof ep[3]!=='string')))throw Error()
 if(data.log?.some(x=>typeof x?.name!=='string'||!Number.isFinite(x.time)))throw Error()
 if(!confirm('Replace this browser’s profile with the selected backup?'))return
 stopSync()
 localStorage.setItem('seasoncue1',JSON.stringify(data));if(version)localStorage.setItem('syncRev',version);location.reload()
}
let rev=Number(localStorage.getItem('syncRev')),syncTimer,writing=false,previous=JSON.stringify(state)
function stopSync(){clearTimeout(syncTimer);rev=0;localStorage.removeItem('syncRev')}
async function saveCloud(version){
 const data=JSON.stringify(state)
 if(writing)return
 writing=true
 try{
 const result=await server('profile',{version,data})
 rev=result.rev;localStorage.setItem('syncRev',rev);previous=data
 if($('syncNote'))$('syncNote').textContent='Profile saved to your account.'
 }catch{stopSync();if($('syncNote'))$('syncNote').textContent='Sync paused. Reopen your profile and compare the cloud copy before retrying.'}
 finally{writing=false;if(rev&&previous!==JSON.stringify(state))window.scheduleSync()}
}
window.scheduleSync=()=>{if(!rev||previous===JSON.stringify(state))return;clearTimeout(syncTimer);syncTimer=setTimeout(()=>saveCloud(rev),900)}
async function accountPanel(){
 const box=$('account')
 try{
  let remote=await server('profile')
  if(!box.isConnected)return
  box.innerHTML='<h3>Account sync</h3><p>'+(rev?'Automatic uploads enabled.':'Using local picks.')+' Load the latest cloud copy when switching devices.</p><div class=actions>'+btn('pushMe','Upload & enable sync')+(remote.rev?btn('pullMe','Load cloud profile'):'')+btn('pause','Use local only')+btn('deleteMe','Delete account data')+'</div>'
  $('pushMe').onclick=async()=>{if(remote.rev&&!confirm('Replace the cloud profile with your local picks?'))return;await saveCloud(remote.rev);accountPanel()}
  if($('pullMe'))$('pullMe').onclick=()=>restore(JSON.parse(remote.data),remote.rev)
  $('pause').onclick=()=>{stopSync();accountPanel()}
  $('deleteMe').onclick=async()=>{if(confirm('Delete your WatchCue cloud copy, community ratings and room data? Local picks will remain.')){stopSync();try{await server('erase',{erase:true});accountPanel();$('syncNote').textContent='Cloud data deleted.'}catch{$('syncNote').textContent='Deletion failed. Try again online.'}}}
 }catch{box.textContent='Local profile · Online sync is unavailable here.'}
}
if('serviceWorker' in navigator&&location.protocol==='https:'&&!location.hostname.includes('preview'))navigator.serviceWorker.register('./sw.js').catch(()=>{})
