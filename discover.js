function facts(a){return details[a.name]||{}}
function duration(a){return facts(a).mins||null}
function persist(){
 try{localStorage.setItem('seasoncue1',JSON.stringify(state))}
 catch{$('searchNote').textContent='Storage is full. Export your profile before closing.'}
 if(window.scheduleSync)window.scheduleSync()
}
function logAction(a,type){
 state.log.unshift({name:a.name,type,time:Date.now(),provider:service(a)})
 state.log.length=Math.min(state.log.length,500)
}
function related(a,b){
 const x=facts(a),y=facts(b)
 const shared=[...(x.gs||[]).filter(g=>g!=='Scripted'&&y.gs?.includes(g)),...(x.cast||[]).filter(c=>y.cast?.includes(c)),...(x.director||[]).filter(d=>y.director?.includes(d))]
 const tags=Array.from(a.tags||'').filter(t=>b.tags?.includes(t)).map(t=>genres[t])
 const words=new Set((x.plot||'').toLowerCase().match(/[a-z]{6,}/g)||[])
 const themes=[...words].filter(w=>!['through','between','before','against','series','people','friends','becomes','themselves','family','around'].includes(w)&&y.plot?.toLowerCase().includes(w))
 return {score:shared.length*4+tags.length*2+Math.min(3,themes.length),why:[...new Set([...shared,...tags,...themes])].slice(0,3).join(' · ')}
}
function parseQuery(q){
 const literal={note:'',test:(a,k,t)=>[a.name,t,labels[k],a.year,...(facts(a).cast||[]),...(facts(a).director||[])].join(' ').toLowerCase().includes(q)}
 if(!q||catalog.some(a=>a.name.toLowerCase()===q))return literal
 const ref=q.match(/like (.+?)(?: but | under |$)/)?.[1]
 const like=ref&&catalog.find(a=>a.name.toLowerCase()===ref)
 const time=q.match(/(?:under|within|less than|max|up to) (\d+)\s*(h|hour|minute|min|m)?/)
 const max=time?Number(time[1])*(time[2]?.startsWith('h')?60:1):like&&q.includes('shorter')?duration(like):0
 const y=q.match(/\b(19\d\d|20\d\d)\b/)
 const pr=providers.find(p=>q.includes(p.toLowerCase()))
 const holiday=Object.keys(labels).find(k=>q.includes(labels[k].toLowerCase()))
 const movie=/\b(movies?|films?)\b/.test(q),tv=/\b(episodes?|shows?|series|tv show)\b/.test(q)
 const tags=Object.entries({h:/horror|scary|terrifying/,r:/romant|romance|drama/,a:/action|superhero|sci.fi/,c:/funny|laugh|comed/,f:/fantasy|family/,m:/thriller|myster|spooky/,n:/animat|anime/,d:/documentar/}).filter(([,r])=>r.test(q)).map(([t])=>t)
 if(!like&&!time&&!y&&!pr&&!holiday&&!movie&&!tv&&!tags.length)return literal
 const limits=[like&&'Like '+like.name,pr,holiday,y?.[0],movie?'Movie':tv?'TV':'',...tags.map(t=>genres[t]),max?'< '+max+' min':''].filter(Boolean)
 return {smart:true,like,note:'Filters · '+limits.join(' · ')+(/gore|violence|without|no blood/.test(q)?' · Content warnings unavailable. Check individual titles.':'')+(like&&q.includes('shorter')&&!max?' · Reference runtime unknown.':''),
 test:(a,k,t)=>a!==like&&(!like||related(like,a).score>0)&&(!pr||service(a)===pr)&&(!holiday||holiday===k)&&(!movie||a.movie)&&(!tv||!a.movie)&&(!y||(a.year||facts(a).year)==y[0])&&(!max||duration(a)&&duration(a)<max)&&tags.every(g=>a.tags?.includes(g))&&(!q.includes('superhero')||/superhero|superpower|superman|the flash|spider.man|batman|arrow|marvel|supergirl|legends of tomorrow/i.test(a.name+' '+facts(a).plot+' '+facts(a).gs))}
}
function weatherScene(key){
 const layer=$('weather');layer.replaceChildren()
 document.body.classList.toggle('still',!!state.reduceMotion)
 if(state.reduceMotion||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const kind='CW'.includes(key)?'snow':'hH'.includes(key)?'fog':key==='m'?'rain':'rV'.includes(key)?'heart':'FTB'.includes(key)?'leaf':key==='a'?'meteor':key==='n'?'cloud':'glow'
 for(let i=0;i<({cloud:3,fog:4,meteor:5,rain:48}[kind]||23);i++){
  const dot=document.createElement('i');dot.className=kind;dot.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;animation-delay:-'+Math.random()*18+'s'
  dot.textContent=kind==='heart'?'♥':kind==='leaf'?'❧':''
  layer.append(dot)
 }
}
