const base=[
['The Flash','Netflix',13,'C209 Running to Stand Still|C109 The Man in the Yellow Suit|C309 The Present|C409 Don’t Run'],
['Dash & Lily','Netflix',0,'C101 Dash|C102 Lily|C106 Christmas Eve|C107 Christmas|N108 New Year’s Eve'],
['Virgin River','Netflix',0,'C511 The More the Merrier|C512 Father Christmas'],
['Stranger Things','Netflix',2993,'H202 Trick or Treat, Freak|J308 The Battle of Starcourt|P401 The Hellfire Club|U301 Suzie, Do You Copy?|F201 MADMAX|C108 The Upside Down (Christmas epilogue)'],
['Gilmore Girls','Netflix',0,'C110 Forgiveness and Stuff|T309 A Deep-Fried Korean Thanksgiving|W108 Love and War and Snow|F101 Pilot|V615 A Vineyard Valentine|P322 Those Are Strings, Pinocchio|U301 Those Lazy-Hazy-Crazy Days'],
['The Office','Peacock',526,'C210 Christmas Party|H205 Halloween|V216 Valentine’s Day'],
['Friends','HBO Max',431,'C710 The One with the Holiday Armadillo|N510 The One with All the Resolutions|T109 The One Where Underdog Gets Away|H806 The One with the Halloween Party|V114 The One with the Candy Hearts|U325 The One at the Beach|N110 The One with the Monkey'],
['Modern Family','Hulu',80,'C110 Undeck the Halls|H206 Halloween|T608 Three Turkeys|V115 My Funky Valentine|U301 Dude Ranch|P123 Hawaii|N411 New Year’s Eve'],
['The Simpsons','Disney+',83,'C101 Simpsons Roasting on an Open Fire|T207 Bart vs. Thanksgiving|H203 Treehouse of Horror|U725 Summer of 4 Ft. 2|V415 I Love Lisa'],
['Rick and Morty','Hulu',216,'C103 Anatomy Park|C610 Ricktional Mortpoon’s Rickmas Mortcation|T506 Rick & Morty’s Thanksploitation Spectacular|T603 Bethic Twinstinct'],
['Heartstopper','Netflix',0,'C305 Winter|U301 Love|W102 Crush'],
['Fuller House','Netflix',3081,'C212 Nutcrackers|N213 Happy New Year Baby|T206 Fuller Thanksgiving|H204 Curse of Tanner Manor|U301 Best Summer Ever']
]
const labels={X:'Anytime',S:'St. Patrick’s Day',Y:'New Year’s Eve',E:'Easter',D:'Earth Day',A:'April Fools’ Day',M:'Mother’s Day',R:'Father’s Day',C:'Christmas',N:'New Year’s',W:'Winter',V:'Valentine’s Day',P:'Spring',U:'Summer',J:'Fourth of July',B:'Back to school',F:'Fall',H:'Halloween',T:'Thanksgiving'}
const patterns={C:/christmas|xmas|x-mas|santa claus|yuletide|holiday season|holiday party/i,N:/new year['’]?s/i,W:/snowstorm|snow day|winter|blizzard|ice skating|snowed in/i,V:/valentine/i,P:/spring|easter|prom night|graduation/i,U:/summer|beach vacation|pool party/i,J:/fourth of july|july 4th|independence day/i,B:/back to school|first day of school|school starts|school year begins/i,F:/autumn|fall festival|pumpkin patch|homecoming/i,H:/halloween|trick.or.treat/i,T:/thanksgiving/i}
const providers=['Netflix','Hulu','Disney+','HBO Max','Peacock','Prime Video','Apple TV+','Paramount+','Other']
let state=JSON.parse(localStorage.getItem('seasoncue1')||'null')||{services:['Netflix'],fav:['The Flash'],mapping:{},saved:[],extra:[]}
base.find(a=>a[0]==='The Office')[3]+='|S619 St. Patrick’s Day'
base.find(a=>a[0]==='Modern Family')[3]+='|M221 Mother’s Day'
let catalog=base.map(([name,p,id,data],i)=>({name,p,id,tags:builtTags[i],eps:data.split('|').map(t=>[t[0],+t[1],+t.slice(2,4),t.slice(5)])})).concat(additions.map(a=>({...a,p:providers[a.provider]})))
for(const [entry,url,file,source] of expansion){
 catalog.push(entry)
 directLinks[entry.name]=url
 artwork[entry.name]={file,source}
}
for(let a of state.extra){
let old=catalog.find(x=>x.name===a.name&&!x.movie)
if(old){old.id=a.id;for(let ep of a.eps)if(!old.eps.some(e=>e[1]===ep[1]&&e[2]===ep[2]))old.eps.push(ep)}
else catalog.push(a)
}
state.votes=Object.assign(Object.create(null),state.votes||{})
state.watched??=[]
state.log??=[];state.follow??=[];state.clicks??={}
let pageSize=30,displayRows=[],lastFilters=''

state.endorsed??=[]
$('historyBtn').onclick=showActivity
state.seasonal??=true
$('timed').checked=state.seasonal
$('timed').onchange=()=>{
 state.seasonal=$('timed').checked;state.timingAnswered=true
 if(savedOnly||browsing){savedOnly=false;browsing=false;filters()}
 paint()
}
function fitsMood(a,moods){
 return !moods?.length||moods.includes('Surprise me')||Array.from(a.tags||'').some(t=>moods.includes(genres[t]))
}
let browsing=false
function browse(on){
browsing=on;savedOnly=false;filters();paint()
}
$('allYear').onclick=()=>browse(true)
$('seasonal').onclick=()=>browse(false)
$('format').onchange=$('findTitle').oninput=()=>paint()
const service=a=>state.mapping[a.name]||a.p,toggle=(a,v)=>a.includes(v)?a.splice(a.indexOf(v),1):a.push(v),options=(a,v)=>a.map(x=>'<option '+(x===v?'selected':'')+'>'+esc(x)+'</option>').join('')
let savedOnly=false,pending=new Set()
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
function season(d){
const special=occasion(d);if(special)return special
let n=(d.getMonth()+1)*100+d.getDate(),t=new Date(d.getFullYear(),10,1),th=22+(11-t.getDay())%7
return n<=105?'NW':n<201?'W':n<=215?'VW':n<301?'W':n<601?'P':n<626?'U':n<=707?'JU':n<815?'U':n<916?'BF':n<1001?'F':n<=1031?'H':n<=1100+th?'T':n<=1226?'C':'NC'}
function cover(i,s,e){
const pal=['#ff5424','#e85588','#50ac91','#ce2847','#f0a560','#507edc','#9a60d8','#d37563','#f6ad30','#63ce89','#3dbcb0','#d76a98'][i%12]
let seed=(i+1)*123+e*21+s*4,r=()=>((seed=seed*16807%2147483647)/2147483647)
let pic='<rect width="300" height="170" fill="'+pal+'"/><circle cx="'+(85+r()*140)+'" cy="72" r="48" fill="#ffeec9" opacity=".7"/>'
for(let j=0;j<2;j++){
for(let x=-5;x<310;x+=18){
let h=r()*65+17+j*6,y=130+j*30-h
let ink=j?'#14102b':'#28144899'
pic+= [2,3,4,10].includes(i)?'<path d="M'+x+' '+y+'l-24 '+h+'h48Z" fill="'+ink+'"/>':'<rect x="'+x+'" y="'+y+'" width="19" height="125" fill="'+ink+'"/>'
if(![2,3,4,10].includes(i))for(let a=y+4;a<150;a+=8)if(r()>.5)pic+='<rect x="'+(x+5)+'" y="'+a+'" height="3" width="5" fill="#ffdda4"/>'
}}
if(i===0)pic+='<path d="M201 -5L116 85H148L98 178L197 65H160Z" fill="#ffdf58" stroke="#fff4cb" stroke-width="3"/>'
for(let a=0;a<50;a++)pic+='<circle cx="'+r()*300+'" cy="'+r()*160+'" r="'+r()*1.7+'" fill="white" opacity=".72"/>'
if(catalog[i]?.movie){
const a=catalog[i],winter=['C','W','N'].includes(a.eps[0][0])
pic+='<rect width="300" height="170" fill="#090729" opacity=".46"/>'
if(winter)for(let j=0;j<35;j++)pic+='<circle cx="'+r()*300+'" cy="'+r()*170+'" r="'+(1+r())+'" fill="white" opacity=".7"/>'
let lines=['']
for(let word of a.name.split(' ')){let n=lines.length-1;if(lines[n].length+word.length>19)lines.push(word);else lines[n]+=(lines[n]?' ':'')+word}
lines.forEach((line,n)=>pic+='<text x="150" y="'+(100+(n-(lines.length-1)/2)*22)+'" text-anchor="middle" fill="white" font-size="19" font-weight="800" font-family="Georgia,serif">'+esc(line)+'</text>')
}
return '<svg aria-hidden="true" viewBox="0 0 300 170"  preserveAspectRatio="xMidYMid slice">'+pic+'</svg>'}
async function api(path){let r=await fetch('https://api.tvmaze.com/'+path,{signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error();return r.json()}
function posterMarkup(i,s,e,still,quiz=false){
 const a=catalog[i], asset=artwork[a.name]
 const url=asset?.file||a.poster||still
 if(!url||!url.match(/^(art\/\d+\.webp|https:\/\/)/))return cover(i,s,e)
 const fallback=asset?.source||still||''
 return '<img class="poster" loading="'+(quiz?'eager':'lazy')+'" decoding="async" alt="'+esc(a.name)+' poster" src="'+esc(url)+'" data-backup="'+esc(fallback)+'" data-index="'+i+'" data-s="'+s+'" data-e="'+e+'">'
}
document.addEventListener('error',ev=>{
 const el=ev.target
 if(!el.classList?.contains('poster'))return
 const backup=el.dataset.backup
 if(backup?.startsWith('https://')&&backup!==el.src){el.dataset.backup='';el.src=backup;return}
 el.outerHTML=cover(+el.dataset.index,+el.dataset.s,+el.dataset.e)
},true)
async function enrich(a){
 if(artwork[a.name]||a.poster||!a.id||pending.has(a.name))return
 pending.add(a.name)
 try{
 const show=await api('shows/'+a.id)
 a.poster=show.image?.medium
 if(a.poster)paint()
 }catch{}
}
function paint(){
persist()
let d=new Date($('date').value+'T12:00:00'),keys=season(d),mode=$('mode').value,p=$('provider').value
$('day').textContent=d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})
$('reset').style.display=iso(new Date())===iso(d)?'none':'inline-flex'
$('head').textContent=labels[keys[0]]+('SYEDAMRJ'.includes(keys[0])?'':['C','N','H','T'].includes(keys[0])?' season':' picks')
$('timed').checked=state.seasonal
const personal=state.moods?.length&&!state.moods.includes('Surprise me')
const theme=state.seasonal
if(!theme&&!savedOnly)$('head').textContent='Your picks'
$('sub').textContent=personal?state.moods.join(' · ')+' — '+(theme?'seasonal matches get a boost.':'all year round.'):(theme?'Find a story that fits the season.':'Recommendations from your services, all year round.')
if(savedOnly){$('head').textContent='Saved picks';$('sub').textContent='Everything you bookmarked, across all seasons.'}
$('saved').innerHTML=book+'<span>Saved</span> '+state.saved.length
$('saved').classList.toggle('active',savedOnly)
$('allYear').classList.toggle('active',browsing&&!savedOnly)
$('seasonal').classList.toggle('active',!browsing&&!savedOnly)
$('allYear').textContent='Browse all · '+catalog.length
if(browsing&&!savedOnly){$('head').textContent='Movies & TV';$('sub').textContent='Every season and service. Choose a filter to narrow the list.'}
const profile=feedbackProfile()
let items=[],query=$('findTitle').value.toLowerCase().trim(),format=$('format').value
const signature=[mode,p,query,format,browsing,savedOnly,theme,$('date').value].join('|')
if(signature!==lastFilters)pageSize=30
lastFilters=signature
const parsed=parseQuery(query)
$('searchNote').textContent=parsed.note
catalog.forEach((a,i)=>a.eps.forEach(([k,s,e,title,img])=>{
let key=a.name+s+'-'+e,f=state.fav.includes(a.name),pr=service(a)
const recommended=!savedOnly&&!browsing
if(savedOnly&&!state.saved.includes(key))return
if(recommended){
 if(state.watched.includes(key))return
 if(!state.services.includes(pr)&&!(query&&!parsed.smart))return
 if(mode==='All titles'&&!query){
  if(!fitsMood(a,state.moods))return

 }
}
if(format==='Movies'&&!a.movie||format==='TV shows'&&a.movie)return
if(query&&!parsed.test(a,k,title))return
if(mode==='Favorites'&&!f||mode!=='All titles'&&mode!=='Favorites'&&mode!==a.name||p!=='All services'&&p!==pr)return
let taste=personalizedRank(a,profile)
items.push({a,i,k,s,e,title,key,pr,img,rank:taste})}))
const recommend=!savedOnly&&!browsing
const seasonOn=theme&&recommend
items=sortPicks(items,{recommend,seasonOn,unique:!savedOnly&&(!query||parsed.smart)&&mode==='All titles',keys})
if(parsed.like)items.sort((x,y)=>related(parsed.like,y.a).score-related(parsed.like,x.a).score)
displayRows=items
$('moreCards').hidden=items.length<=pageSize
$('moreCards').onclick=()=>{pageSize+=30;paint()}
applyTheme($('date').value,recommend?items:null)
const count=items.filter(x=>x.match).length
$('matchNote').textContent=seasonOn&&items.length?(count?'✦  '+count+' seasonal match'+(count===1?'':'es')+' moved into your mix for '+d.toLocaleDateString('en-US',{month:'long',day:'numeric'})+'.':'No seasonal matches with these filters. Showing your usual picks.'):''
$('heading').innerHTML=(savedOnly?'Saved picks':browsing?'All titles':'Picks for you')+' <small>('+items.length+')</small>'
$('list').innerHTML=items.slice(0,pageSize).map(({a,i,k,s,e,title,key,pr,img,match,rank},j)=>{
let [url,linkLabel]=destination(a,pr)
let badge=a.movie?'MOVIE · '+a.year:'S'+String(s).padStart(2,'0')+' · E'+String(e).padStart(2,'0')
let category=a.movie?Array.from(a.tags,t=>genres[t]).slice(0,2).join(' · '):a.name
return '<article class=row><div class=thumb role=button tabindex=0 data-detail="'+j+'" aria-label="Details for '+esc(a.name)+'">'+posterMarkup(i,s,e,img)+(match?'<span class="matchBadge">✦ '+esc(match.label)+'</span>':'')+'</div><div class=info><strong class=fitScore title="Estimated from your taste and ratings">'+matchPercent(a,rank)+'% match</strong><div class=tag>'+esc(category)+' <span>'+badge+'</span></div><h3><a data-detail="'+j+'" href="#details">'+esc(title)+'</a></h3><p>'+({209:'A Christmas celebration in Central City goes off script.',109:'Barry and the Wests get ready for Christmas.',309:'Team Flash gathers for a Christmas party.',409:'Holiday shopping takes a surprising turn.',608:'Team Flash celebrates Christmas together.'}[i===0?s*100+e:0]||(k==='X'?(a.movie?'Movie · '+a.year:'Season '+s+' · Episode '+e):!theme&&!browsing&&!savedOnly?(a.movie?'Movie · '+a.year:'Season '+s+' · Episode '+e):labels[k]+(('SDR'.includes(k)||a.name==='Brave')&&a.movie?' themed pick':a.movie?' movie':' episode')))+'</p><a href="#details" class=peek data-detail="'+j+'">Details &amp; trailer</a></div>'+rateBar(a,key,j)+'<a class=service target=_blank rel=noopener href="'+esc(url)+'">'+(linkLabel==='Netflix'?'<b>N</b>':'')+esc(linkLabel)+' ↗</a><button aria-label="Save '+esc(title)+'" aria-pressed="'+state.saved.includes(key)+'" class="'+(state.saved.includes(key)?'active':'')+'" data-save="'+j+'">'+book+'</button></article>'}).join('')||'<div id=empty><h3>'+(savedOnly?'No saved picks here':'No matches for these filters')+'</h3><p>'+(savedOnly?'Bookmark a title or clear your filters.':'Try Browse all or undo watched titles in My activity.')+'</p><button id=clear>Show all my picks</button></div>'
$('list').onclick=ev=>{
 const target=ev.target.closest('[data-detail]')
 if(target){ev.preventDefault();openTitle(items[target.dataset.detail]);return}
 const button=ev.target.closest('[data-feedback]')
 if(!button)return
 const {feedback,index}=button.dataset,{a,key}=items[index]
 if(feedback==='recommend')return recommendToFriend(a)
 if(feedback==='seen')toggle(state.watched,key)
 else{
  const value=feedback==='up'?1:-1
  if(state.votes[a.name]===value)delete state.votes[a.name]
  else state.votes[a.name]=value
 }
 logAction(a,feedback);paint()
 const next=$('list').querySelectorAll('[data-feedback="'+feedback+'"]')
 next[Math.min(+index,next.length-1)]?.focus({preventScroll:true})
}
document.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>{toggle(state.saved,items[b.dataset.save].key);logAction(items[b.dataset.save].a,'bookmark');paint()})
if($('clear'))$('clear').onclick=()=>{browse(false);if($('clear'))browse(true)}
items.slice(0,pageSize).filter(o=>!artwork[o.a.name]&&!o.a.poster).forEach(o=>enrich(o.a))
}
function filters(){
$('format').selectedIndex=0;$('findTitle').value=''
$('mode').innerHTML=options(['All titles','Favorites',...catalog.map(a=>a.name).sort()])
$('provider').innerHTML=options(['All services',...(savedOnly||browsing?providers:state.services)])}
function settings(){
for(let [id,arr,values] of [['services',state.services,providers],['shows',state.fav,catalog.map(a=>a.name)]]){
$(id).innerHTML=''
values.forEach(v=>{let b=document.createElement('button');b.className=arr.includes(v)?'active':'';b.textContent=(arr.includes(v)?'✓ ':'')+v;b.onclick=()=>{if(id==='shows'&&state.order)state.order[v]=arr.includes(v)?5:-5;if(id==='shows')state.autoFav=(state.autoFav||[]).filter(n=>n!==v);toggle(arr,v);settings()};$(id).append(b)})}
$('assign').innerHTML=catalog.map(a=>'<div class=line style="margin:7px 0"><span style="flex:1">'+esc(a.name)+'</span><select aria-label="Service for '+esc(a.name)+'">'+options(providers,service(a))+'</select></div>').join('')
document.querySelectorAll('#assign select').forEach((b,i)=>b.onchange=()=>{state.mapping[catalog[i].name]=b.value;if(!state.services.includes(b.value))state.services.push(b.value);settings()})
filters();paint()}
$('search').onsubmit=async ev=>{
ev.preventDefault();let out=$('results');out.textContent='Searching…'
try{let data=await api('search/shows?q='+encodeURIComponent($('query').value));out.innerHTML=data.length?'Watch on <select aria-label="New show service" id=newService>'+options(providers,state.services[0])+'</select>':'No titles found.'
for(let {show} of data.slice(0,5)){let b=document.createElement('button');b.textContent='+ '+show.name+' ('+(show.premiered||'').slice(0,4)+')';out.append(b)
b.onclick=async()=>{let p=$('newService').value;out.textContent='Checking episode summaries…'
try{let a=catalog.find(a=>!a.movie&&(a.id===show.id||a.name===show.name))
if(!a){let eps=[];for(let e of await api('shows/'+show.id+'/episodes')){for(let k of 'CNVHTJWPUBF')if(patterns[k].test(e.name+' '+(e.summary||''))){eps.push([k,e.season,e.number,e.name,e.image?.medium]);break}}
if(!eps.length){out.textContent='No seasonal clues found for '+show.name+'. Try another series.';return}
a={name:show.name,p,id:show.id,eps,poster:show.image?.medium};catalog.push(a);state.extra.push(a)}
state.mapping[a.name]=p;if(!state.fav.includes(a.name))state.fav.push(a.name);if(!state.services.includes(p))state.services.push(p)
out.textContent=a.name+' added · '+a.eps.length+' seasonal episodes across the year.';settings()
}catch{out.textContent='Could not load episodes. Try again later.'}}}
}catch{out.textContent='TVmaze is unavailable. The built-in shows still work.'}}
$('prefs').onclick=()=>{settings();$('panel').showModal()}
$('saved').onclick=()=>{savedOnly=!savedOnly;filters();paint()}
$('mode').onchange=$('provider').onchange=paint
$('date').onchange=()=>{if(!$('date').value)$('date').value=iso(new Date());savedOnly=false;browsing=false;refreshJumps(new Date($('date').value+'T12:00:00').getFullYear());filters();paint()}
$('reset').onclick=()=>{$('date').value=iso(new Date());$('date').onchange()}
$('reset').click()
