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
// For returning shows, look for a new primary poster at most once a week.
// Keep the bundled artwork in place until its replacement has decoded.
const returningShows={"art/002.webp": 38893, "art/008.webp": 83, "art/009.webp": 216, "art/158.webp": 107, "art/159.webp": 55350, "art/164.webp": 67, "art/167.webp": 30, "art/172.webp": 41821, "art/174.webp": 672, "art/178.webp": 60526, "art/185.webp": 46562, "art/186.webp": 41632, "art/188.webp": 41489, "art/191.webp": 65264, "art/192.webp": 52110, "art/195.webp": 65860, "art/197.webp": 53647, "art/199.webp": 47549, "art/200.webp": 53443, "art/202.webp": 44458, "art/205.webp": 60, "art/206.webp": 112, "art/214.webp": 713, "art/900009.webp": 52343, "art/900030.webp": 44778, "art/900034.webp": 51394, "art/900037.webp": 5, "art/900051.webp": 75632, "art/900052.webp": 34685, "art/900054.webp": 84, "art/900055.webp": 215, "art/900058.webp": 48830, "art/900059.webp": 32938, "art/900065.webp": 20263, "art/900067.webp": 32, "art/900072.webp": 84836, "art/900075.webp": 37336, "art/900076.webp": 43031, "art/900077.webp": 49041, "art/900079.webp": 37196, "art/900083.webp": 33352, "art/900090.webp": 44885, "art/900091.webp": 44933, "art/900092.webp": 38052, "art/900093.webp": 35951, "art/900094.webp": 58323, "art/900095.webp": 45039, "art/900096.webp": 41414, "art/900097.webp": 41524, "art/900099.webp": 61315, "art/900100.webp": 60090, "art/900101.webp": 51550, "art/900105.webp": 45928, "art/900106.webp": 48090, "art/900114.webp": 59344, "art/900117.webp": 36672, "art/900118.webp": 46573, "art/900125.webp": 706, "art/900126.webp": 54723, "art/900128.webp": 894, "art/900130.webp": 72427, "art/900136.webp": 85255, "art/900137.webp": 6405, "art/900147.webp": 4972, "art/900149.webp": 269, "art/900156.webp": 47199, "art/900163.webp": 79867, "art/900169.webp": 50701, "art/900172.webp": 57205, "art/900174.webp": 61740, "art/900180.webp": 64501, "art/900186.webp": 74979, "art/900188.webp": 60879, "art/900189.webp": 52910, "art/900194.webp": 45840, "art/900195.webp": 61684, "art/900197.webp": 3164, "art/900202.webp": 71529, "art/900203.webp": 7016, "art/900207.webp": 51965, "art/900211.webp": 81130, "art/900213.webp": 63870, "art/900216.webp": 60523, "art/920383.webp": 538, "art/920384.webp": 305, "art/920385.webp": 3252, "art/920392.webp": 81, "art/920408.webp": 6544, "art/920409.webp": 115, "art/920429.webp": 812, "art/920441.webp": 17725, "art/920450.webp": 3321, "art/920452.webp": 12602, "art/920468.webp": 1559, "art/920470.webp": 1449, "art/920473.webp": 11523, "art/920476.webp": 932, "art/920477.webp": 3507, "art/920479.webp": 899, "art/920481.webp": 3330, "art/920483.webp": 2013, "art/920489.webp": 3509, "art/920495.webp": 3211, "art/920505.webp": 1381, "art/920507.webp": 353, "art/920508.webp": 3334, "art/920517.webp": 3524, "art/920531.webp": 670, "art/920534.webp": 18500, "art/920539.webp": 1555, "art/920541.webp": 3593, "art/920575.webp": 6543, "art/920577.webp": 1837, "art/920579.webp": 3131, "art/920587.webp": 347, "art/920588.webp": 593, "art/920589.webp": 2285, "art/920590.webp": 4531, "art/920600.webp": 394, "art/920610.webp": 56, "art/920611.webp": 3371, "art/920639.webp": 3137, "art/920644.webp": 59, "art/920646.webp": 103, "art/920647.webp": 1437, "art/920648.webp": 1852, "art/920664.webp": 328, "art/920665.webp": 4368, "art/920666.webp": 4619, "art/920669.webp": 2091, "art/920697.webp": 2246, "art/920713.webp": 3080, "art/920725.webp": 4438, "art/920766.webp": 704, "art/920772.webp": 3156, "art/920785.webp": 1505, "art/920830.webp": 756, "art/920854.webp": 3142, "art/920856.webp": 4439, "art/920860.webp": 938, "art/920866.webp": 285, "art/920883.webp": 27515, "art/920921.webp": 6575, "art/920955.webp": 302, "art/920959.webp": 3003, "art/920981.webp": 686, "art/920989.webp": 562, "art/920990.webp": 5661, "art/921016.webp": 4139, "art/921082.webp": 24717, "art/921086.webp": 3527, "art/921117.webp": 729, "art/921151.webp": 974, "art/921162.webp": 13529, "art/921190.webp": 2548, "art/921191.webp": 4091, "art/921194.webp": 891, "art/921267.webp": 1522, "art/921327.webp": 4156, "art/921343.webp": 4201, "art/921400.webp": 1193, "art/921471.webp": 3971, "art/921531.webp": 793, "art/921678.webp": 4112}
const updatedSources={"art/002.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/617/1544047.jpg", "art/008.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/637/1594614.jpg", "art/009.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/626/1566363.jpg", "art/158.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/589/1474468.jpg", "art/159.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/644/1611887.jpg", "art/164.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/644/1611931.jpg", "art/167.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/642/1607475.jpg", "art/172.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/512/1281879.jpg", "art/174.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/595/1489325.jpg", "art/178.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/477/1194725.jpg", "art/185.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/563/1409008.jpg", "art/186.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/652/1630937.jpg", "art/188.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/231/579601.jpg", "art/191.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/431/1077859.jpg", "art/192.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/434/1085305.jpg", "art/195.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/554/1385070.jpg", "art/197.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/657/1643958.jpg", "art/199.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/570/1427139.jpg", "art/200.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/576/1440848.jpg", "art/202.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/634/1585930.jpg", "art/205.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/644/1611234.jpg", "art/206.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/641/1604427.jpg", "art/214.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/594/1486607.jpg", "art/900176.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/625/1563509.jpg", "art/900180.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/581/1453640.jpg", "art/900188.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/630/1575480.jpg", "art/900257.webp": "https://occ-0-1328-1327.1.nflxso.net/dnm/api/v6/HNFRnomk78VMaptsfvNUgeCgI0o/AAAABQc1FsoTjUH1ITxsIjX6FrYslxNLx3PVvsDidNyQTWHjnyruVAV3U1FVDkC0hnSP4haLfwiHury_rDV3345KYTy9bovdiCO03xjb.jpg?r=bd0", "art/910037.webp": "https://occ-0-1328-1327.1.nflxso.net/dnm/api/v6/HNFRnomk78VMaptsfvNUgeCgI0o/AAAABeismfzIDcXY_8srZ3KAIqIkDmyhsJEOEr1uW1IkrvqNLAD_RXaMTASQnnIzkjI7fBzKfkbmCyKIxOzz1kT3UbGLVtHwcDWRwx9A1bqyCPeuprDbAhXbLl6oEIu28xzMOXrEJA.jpg?r=ee7", "art/910064.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/653/1633552.jpg", "art/910192.webp": "https://m.media-amazon.com/images/M/MV5BNmM0MmY5MTQtMTdiNS00MzJmLTkzYmQtZjNlN2FiNDIzYmE2XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920031.webp": "https://m.media-amazon.com/images/M/MV5BNGUzYzNlMzItN2I1My00MGMxLWExMDItYjgwZWVkMjFjM2NiXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920065.webp": "https://m.media-amazon.com/images/M/MV5BOGExMjg5N2ItYmQ2NC00YjhjLTk3MWQtYTI5MDE5NWNkZjE1XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920302.webp": "https://occ-0-1328-1327.1.nflxso.net/dnm/api/v6/HNFRnomk78VMaptsfvNUgeCgI0o/AAAABcd_AOqhyx89lkayL6d-9kZS-PkcB8amritYe6cNmU_D8I8et6NHAfHXihhMG7Lxy3xWi8Q-v6TDWH8vKZ058Esv6-g_y73dhLwt.jpg?r=139", "art/900201.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/213/533548.jpg", "art/900217.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/537/1343373.jpg", "art/900130.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/648/1620785.jpg", "art/900127.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/63/158548.jpg", "art/900183.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/19/48364.jpg", "art/900162.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/564/1412472.jpg", "art/900278.webp": "https://m.media-amazon.com/images/M/MV5BODcwOTdjZTItZDA5Zi00YzgwLTkwMmQtNTk2Zjc2ZDc1ZjlkXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900285.webp": "https://m.media-amazon.com/images/M/MV5BNzYzOWQ4ZjYtMmQyMS00Y2YwLWIxNDctZDlhNjcxZDE5MjVhXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900287.webp": "https://m.media-amazon.com/images/M/MV5BZWMxMDVjMDctMmQ4My00YTZhLWJjODUtNzVhMDE4NmNhMGI3XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900281.webp": "https://m.media-amazon.com/images/M/MV5BMjQ2NDU3NDE0M15BMl5BanBnXkFtZTgwMjA3OTg0MDI@._V1_QL75_UX360_.jpg", "art/900283.webp": "https://m.media-amazon.com/images/M/MV5BNjg2NTcwYWQtYzk4NS00MTJhLWEzZjItMzIxNjk3YzlkYzU0XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900266.webp": "https://m.media-amazon.com/images/M/MV5BNDMzZDZhMTQtYzJkNi00OTI2LThjNDUtN2I2N2JjZmYwMWM5XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900286.webp": "https://m.media-amazon.com/images/M/MV5BN2FkMTRkNTUtYTI0NC00ZjI4LWI5MzUtMDFmOGY0NmU2OGY1XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900282.webp": "https://m.media-amazon.com/images/M/MV5BMTY4YjM1OGItMDlmMi00OTU1LWEzM2MtZGMyZTQ1NzhiM2VhXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900290.webp": "https://m.media-amazon.com/images/M/MV5BNTE5NzMxNzkwNl5BMl5BanBnXkFtZTgwOTQ0Nzk5NzE@._V1_QL75_UX360_.jpg", "art/900284.webp": "https://m.media-amazon.com/images/M/MV5BMTQ2NzUxMTAxN15BMl5BanBnXkFtZTcwMzEyMTIwMg@@._V1_QL75_UX360_.jpg", "art/900302.webp": "https://m.media-amazon.com/images/M/MV5BNDUzYjY0NmUtMDM4OS00Y2Q5LWJiODYtNTk0ZTk0YjZhMTg1XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900296.webp": "https://m.media-amazon.com/images/M/MV5BYmM2NDA1ZDQtYTRjNi00NGIwLWJhZmMtM2Q3YjFmZGFjNjZhXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900295.webp": "https://m.media-amazon.com/images/M/MV5BMGIzMGI4OWYtNzdkMy00MjJlLWJiMDMtZjY1Y2UwMzQ0YzY3XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900321.webp": "https://m.media-amazon.com/images/M/MV5BN2Q0YWE1MjktODJlMi00NTRiLWI2ZTctZTAxNjkyODVjM2EyXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900318.webp": "https://m.media-amazon.com/images/M/MV5BMjcyYWQzMmUtNThiYi00MDQ5LWIxMGEtMTVmMjM0MjhkMGU2XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900299.webp": "https://m.media-amazon.com/images/M/MV5BMjI5NTM5MDA2N15BMl5BanBnXkFtZTcwNjkwMzQxNw@@._V1_QL75_UX360_.jpg", "art/900300.webp": "https://m.media-amazon.com/images/M/MV5BMzNmNjQ1NmUtNzhiZS00YWE2LTg4N2ItZTA2ODdmOTMwOTQ1XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900304.webp": "https://m.media-amazon.com/images/M/MV5BYjRlMzM5ZmEtZWU5Yy00NzhkLWJjM2MtMTU0NGY4YjE0ZjIyXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900308.webp": "https://m.media-amazon.com/images/M/MV5BNDU1NzBmZDEtYWU3Yi00NjEyLWJiMTYtN2ZjMGViZGRkMTQ5XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900297.webp": "https://m.media-amazon.com/images/M/MV5BMDUyNTU1MDctYmI2My00MDc5LTgxNzUtZGM1ZmI1YmIyODFhXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900325.webp": "https://m.media-amazon.com/images/M/MV5BZTQyNjk2NmUtZWZlYi00ZDY4LWExYzgtNDY1ZGY3YTA2NDhlXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900326.webp": "https://m.media-amazon.com/images/M/MV5BMmZhOTcyYmItZDA1Zi00MGFmLWFhNjYtOTBiNGIwZTllOGRiXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900345.webp": "https://m.media-amazon.com/images/M/MV5BMWNhN2I2NWUtODkyMi00MmNmLWI3MzUtZTMyZDgxZWFiMDg1XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900334.webp": "https://m.media-amazon.com/images/M/MV5BZjNiZThlNTMtYzBlZi00ZjdmLWJhYWYtMWY3MmJmNzA5OWZlXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900332.webp": "https://m.media-amazon.com/images/M/MV5BMTViMDA4YjgtZDQ4NC00ZDk2LTg0MWItOTc4MTkwMmVkZWRmXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900359.webp": "https://m.media-amazon.com/images/M/MV5BMTEyNzI0MzM4NTReQTJeQWpwZ15BbWU3MDUzMzYwMTQ@._V1_QL75_UX360_.jpg", "art/900367.webp": "https://m.media-amazon.com/images/M/MV5BZGU4YjU2YmYtYzQxMi00OWRmLWJiNjQtZWQ4MDRkZGE1MzMxXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900330.webp": "https://m.media-amazon.com/images/M/MV5BOTgzNDIzMTM2OV5BMl5BanBnXkFtZTcwMTQzNTE4MQ@@._V1_QL75_UX360_.jpg", "art/900338.webp": "https://m.media-amazon.com/images/M/MV5BMTkwMTgwODAxMl5BMl5BanBnXkFtZTgwNTEwNTQ3MDI@._V1_QL75_UX360_.jpg", "art/900372.webp": "https://m.media-amazon.com/images/M/MV5BMzZmMDVhYzYtZDdmZS00MTg1LTliMjMtNDVmZDhkMTM1MTYwXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900340.webp": "https://m.media-amazon.com/images/M/MV5BMzFhZDhjMDAtZWJlZS00ZWUyLWFlZGMtYTcwZjFlODcyMGE2XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900350.webp": "https://m.media-amazon.com/images/M/MV5BZjg0MjliNDctMDE3NS00ZmMzLWE1ODUtZDcyN2I3NDE2YmUxXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900391.webp": "https://m.media-amazon.com/images/M/MV5BMmJkNGNiNjgtMzFlYy00ZDI5LWI2YzktZGVjYjI5MjQyMGU3XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900414.webp": "https://m.media-amazon.com/images/M/MV5BMzMzNmViNjYtN2ViNi00NDM3LWFlMmItNDYyMGIzY2EzZjE2XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900388.webp": "https://m.media-amazon.com/images/M/MV5BMTI1MzE1MDk2N15BMl5BanBnXkFtZTYwMjEwMzI3._V1_QL75_UX360_.jpg", "art/900408.webp": "https://m.media-amazon.com/images/M/MV5BMjQxMWZlZDctZDUwYi00ODFkLWIwMTItNmE1NDFmNDk3NjdkXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900392.webp": "https://m.media-amazon.com/images/M/MV5BOGRhOGNjZjEtNTU2Ni00MDlmLWI3MWEtNzc1OGE2ZmEwZGNhXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900393.webp": "https://m.media-amazon.com/images/M/MV5BMjA2MDQ2ODM3MV5BMl5BanBnXkFtZTcwNDUzMTQ3OQ@@._V1_QL75_UX360_.jpg", "art/900402.webp": "https://m.media-amazon.com/images/M/MV5BNmI0MDEwZTktMzdjMy00NDhmLWI2YjMtNGI4YjY0NDc3MDZkXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900406.webp": "https://m.media-amazon.com/images/M/MV5BMjQwOTc0Mzg3Nl5BMl5BanBnXkFtZTgwOTg3NjI2NzE@._V1_QL75_UX360_.jpg", "art/900403.webp": "https://m.media-amazon.com/images/M/MV5BODNlYmQzY2MtZWZiZS00Y2I0LTkwNjItNjg3MjY5YTFkNWI3XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900422.webp": "https://m.media-amazon.com/images/M/MV5BMDBlYzU2OGMtOGJjNi00ZGZjLWIwNjMtYzdiZjkwYWNjZDljXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900427.webp": "https://m.media-amazon.com/images/M/MV5BY2FjYTZjZTUtNDMyOS00YzViLWFlZjQtZTAzNGQwM2VjYjVjXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900417.webp": "https://m.media-amazon.com/images/M/MV5BOTgyMjc3ODk2MV5BMl5BanBnXkFtZTcwMjY0MjEzMw@@._V1_QL75_UX360_.jpg", "art/900429.webp": "https://m.media-amazon.com/images/M/MV5BNDA2NTg2NjE4Ml5BMl5BanBnXkFtZTYwMjYxMDg5._V1_QL75_UX360_.jpg", "art/900437.webp": "https://m.media-amazon.com/images/M/MV5BNWUzNjIxY2EtNGNjMC00N2U1LTk1YzItMzUwOWIzOTc1OGRjXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900436.webp": "https://m.media-amazon.com/images/M/MV5BMTcyMzUyMzY1OF5BMl5BanBnXkFtZTcwNDQ4ODk1OA@@._V1_QL75_UX360_.jpg", "art/900467.webp": "https://m.media-amazon.com/images/M/MV5BMjE3NzY5NTg0OF5BMl5BanBnXkFtZTcwODk4MzgxNw@@._V1_QL75_UX360_.jpg", "art/900443.webp": "https://m.media-amazon.com/images/M/MV5BMTMxMjY0NzE2M15BMl5BanBnXkFtZTcwNTc3ODcyMw@@._V1_QL75_UX360_.jpg", "art/900428.webp": "https://m.media-amazon.com/images/M/MV5BZWJjZDYwMjgtZDZiMy00YzcyLThjN2YtYjI1ZDQ2ZDJkOTVmXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900455.webp": "https://m.media-amazon.com/images/M/MV5BODJhODczYjUtYzdkMy00Yjc4LTllNWMtZTQ3MDZlYWZjYWEzXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900449.webp": "https://m.media-amazon.com/images/M/MV5BYjVjMzIyZTgtMjQwZS00ODA1LTllY2YtZDhkNjA1OTQ3NjliXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900459.webp": "https://m.media-amazon.com/images/M/MV5BMTYzMDA2ODcxMV5BMl5BanBnXkFtZTgwODMzOTMzNzE@._V1_QL75_UX360_.jpg", "art/910031.webp": "https://m.media-amazon.com/images/M/MV5BNTczMzc4NDY0MF5BMl5BanBnXkFtZTgwMjI3Njg3NjM@._V1_QL75_UX360_.jpg", "art/900479.webp": "https://m.media-amazon.com/images/M/MV5BMjI5ODkyMjA2Nl5BMl5BanBnXkFtZTcwNTcyNTgzNw@@._V1_QL75_UX360_.jpg", "art/910059.webp": "https://m.media-amazon.com/images/M/MV5BMWEzOGU0OTktODU2My00YmYxLTliYjItOTkzMWRhMjMyZGNiXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900474.webp": "https://m.media-amazon.com/images/M/MV5BYWQ4YmNjYjEtOWE1Zi00Y2U4LWI4NTAtMTU0MjkxNWQ1ZmJiXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/910027.webp": "https://m.media-amazon.com/images/M/MV5BYjZhMzFiZjItODA3ZC00MmRhLWIzMGYtMmVjOWUwYTA3MTRjXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900486.webp": "https://m.media-amazon.com/images/M/MV5BNzAwYmRjMzMtNTdkNC00Yzk5LTllZDYtMWRiZGZkNWY2NzMwXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900481.webp": "https://m.media-amazon.com/images/M/MV5BM2Q4NjBhMDUtZWJhNS00ZTM2LTk0ZDEtNDY2M2Y0NTAyOTBiXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900484.webp": "https://m.media-amazon.com/images/M/MV5BMDBiYzk0YTMtNWRiYi00YWY0LWE3NjgtYmJiYTAwZmYzOTM0XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/910000.webp": "https://m.media-amazon.com/images/M/MV5BMzgwNTJjYzgtMTBmMS00MjRhLWJlNTUtNDcyMzFiM2I5MjAwXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/910145.webp": "https://m.media-amazon.com/images/M/MV5BYTY5NWVlOGYtYWIyYi00OGMwLTk2ZWItYTRlZWU5NDU0ZWYxXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/910060.webp": "https://m.media-amazon.com/images/M/MV5BYmIyMDA5YzgtZmNhMC00YWNlLTgwYjItOTc0ZGNjNTcwNzAxXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/910099.webp": "https://m.media-amazon.com/images/M/MV5BZjFjYmUwMGYtYWNkMS00ZTYwLWFjMjItNmNlYmJjZWVkODVhXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/910114.webp": "https://m.media-amazon.com/images/M/MV5BZWZkNDA2YTctZWJhZS00OTAzLThlODMtY2QyMzg1MTEwYjU2XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/910074.webp": "https://m.media-amazon.com/images/M/MV5BMTY3OTg2OTM3OV5BMl5BanBnXkFtZTYwNzY5OTA3._V1_QL75_UX360_.jpg", "art/910083.webp": "https://m.media-amazon.com/images/M/MV5BZTQxMWE5ZTEtYzI1OC00NDdkLWI0YjUtMTk4NjU0YWI4YjY0XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/910111.webp": "https://m.media-amazon.com/images/M/MV5BYTY2YzQ3M2ItNzQ4ZC00NjMyLTg1YjctYjU0MjU4MzZiZTBmXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/910127.webp": "https://m.media-amazon.com/images/M/MV5BMTcwNzAxMDU1M15BMl5BanBnXkFtZTgwNDE2NTU1MTE@._V1_QL75_UX360_.jpg", "art/910126.webp": "https://m.media-amazon.com/images/M/MV5BZjZhZDhiNTctOTIwYy00MGVmLWE1Y2ItMmZjZjllMWM3MjcwXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/910146.webp": "https://m.media-amazon.com/images/M/MV5BNGU4MzMwNzgtOWRiYy00ZWExLWE2YTctZGQ1OWVhYTk4NGM3XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/910086.webp": "https://m.media-amazon.com/images/M/MV5BZmViNGRjNTEtMDc3OC00MTk4LTlkN2MtYWI3Nzg3OGFkN2VlXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/910162.webp": "https://m.media-amazon.com/images/M/MV5BOTZkZjUwZjgtZjk2MS00OWFkLWI0NmItNjUxN2U5YTMzODU4XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920000.webp": "https://m.media-amazon.com/images/M/MV5BNGQ0MzM4NTMtOTNkOC00NDkwLTkyMTUtZmI5ZTlkYmVmYmFjXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920025.webp": "https://m.media-amazon.com/images/M/MV5BNzI2ZDAyNjYtNzgwOS00MTRlLWE3MjUtMTI3M2VmYzQ1ZWJmXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920018.webp": "https://m.media-amazon.com/images/M/MV5BZjI4ZWVkZWQtNjIxNC00ZjAxLThjY2EtM2UxZDhlZDIxOWZkXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/910245.webp": "https://m.media-amazon.com/images/M/MV5BOTQ0OTkzODgyNF5BMl5BanBnXkFtZTgwOTA3OTE4MDE@._V1_QL75_UX360_.jpg", "art/920005.webp": "https://m.media-amazon.com/images/M/MV5BNWRmNmFlZTMtN2E2NC00OGFhLTllN2MtMjE2NzlhZDQyNTUwXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/910204.webp": "https://m.media-amazon.com/images/M/MV5BMjAyOTMyMzUxNl5BMl5BanBnXkFtZTcwODI4MzE0NA@@._V1_QL75_UX360_.jpg", "art/920030.webp": "https://m.media-amazon.com/images/M/MV5BYjViNDQzNmUtYzkxZi00NTk5LTljMmItYjJlZmZkODIxNjU1XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920009.webp": "https://m.media-amazon.com/images/M/MV5BMTIwZjEwZmQtZjZmZi00YmY5LWFjZTAtY2I1ZDlmMjM5NjFmXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/910190.webp": "https://m.media-amazon.com/images/M/MV5BMmZhYWIxMzQtNGUwZS00YmJhLTk3ZGQtYjFjNjVmZGFhYmVkXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/910238.webp": "https://m.media-amazon.com/images/M/MV5BMzE5M2VlODQtNGYxMC00ODgzLTlhOTYtOWYxZGU2ZWM4OThjXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920057.webp": "https://m.media-amazon.com/images/M/MV5BMjkxOTk1MzY4MF5BMl5BanBnXkFtZTgwODQzOTU5ODE@._V1_QL75_UX360_.jpg", "art/920130.webp": "https://m.media-amazon.com/images/M/MV5BODVhNWUwMGItZTg1My00Njg1LTllMjctNzQzMjIzODUyZDhmXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920099.webp": "https://m.media-amazon.com/images/M/MV5BNDBjNTZiNWUtZWFmMy00MzZhLWIyYzAtNjdjMDNmMzg2YTU0XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920040.webp": "https://m.media-amazon.com/images/M/MV5BZTEwMGYzNDktOWEyMi00NTJjLWE5MGQtNmNlNDkxOTYyZDA5XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920067.webp": "https://m.media-amazon.com/images/M/MV5BZGI4YmVhMzMtMWExMS00MGZiLTg2MmItM2I2MWZjODAyM2U5XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920069.webp": "https://m.media-amazon.com/images/M/MV5BYTQ2NTFlNzQtMTEzMi00MzA1LWI5MjgtOGQwMTU5ZGVjY2YyXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920087.webp": "https://m.media-amazon.com/images/M/MV5BMTcxMzg3NDQwNl5BMl5BanBnXkFtZTcwMjk1ODQzMQ@@._V1_QL75_UX360_.jpg", "art/920073.webp": "https://m.media-amazon.com/images/M/MV5BMmFkZWIwNzQtNzdlYS00NTg3LWIzMTctM2U2NWQ0MTVlZmU1XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920131.webp": "https://m.media-amazon.com/images/M/MV5BODg2OWExMmItNzJlNi00ZjJkLTljYmYtMGMyNGM0OWI3NmRmXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920043.webp": "https://m.media-amazon.com/images/M/MV5BMTcxYWE2YmItNzdiNi00OWQ3LThiNDctOTBjYjgwNWNlZGRiXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920179.webp": "https://m.media-amazon.com/images/M/MV5BOTE2YzRkZWMtZTIwNC00MGJkLTg0NDMtODQ3MWM4MDNiMzAwXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920153.webp": "https://m.media-amazon.com/images/M/MV5BNjRjZGUwYzEtMDJjZC00OGMwLTkzMGQtM2QxM2Q3YjIwYmM2XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920186.webp": "https://m.media-amazon.com/images/M/MV5BZTJlNjI5NWYtMDg0ZS00YTk3LThkMzgtY2YxMjA2MTQ2OGVkXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920177.webp": "https://m.media-amazon.com/images/M/MV5BZjY2ZjY3OTgtOTg4MC00NTU1LThmODAtZmRhMjFmZDFiNzk1XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920238.webp": "https://m.media-amazon.com/images/M/MV5BNDMwNjAzNzYwOF5BMl5BanBnXkFtZTcwMDY5NzcyMw@@._V1_QL75_UX360_.jpg", "art/920296.webp": "https://m.media-amazon.com/images/M/MV5BMTU3NDgwYmMtNGFlMi00MzhhLWI4ZmItYTU0NTM3NjJiNTYyXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920219.webp": "https://m.media-amazon.com/images/M/MV5BMTMzMzI0OTIyOF5BMl5BanBnXkFtZTcwMzU1NzEzMg@@._V1_QL75_UX360_.jpg", "art/920251.webp": "https://m.media-amazon.com/images/M/MV5BMjUzM2YzZDAtNzk1MS00YmNmLTg1ZmQtNjgyN2U3NTY0ZjE4XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920141.webp": "https://m.media-amazon.com/images/M/MV5BZjEwOTY5MjMtMTkzMi00Zjk1LThkM2QtZGZhMzQ3MzI3NDNhXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920242.webp": "https://m.media-amazon.com/images/M/MV5BNjBlY2M2MTctMzU3Yi00MTY3LTlkMTAtMzhlMzY1YjZlYTA2XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920248.webp": "https://m.media-amazon.com/images/M/MV5BMmM0MWFiMWItODM2Ny00YjQwLWFhYjEtOTEwYzRjYTBkZjAwXkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/920259.webp": "https://m.media-amazon.com/images/M/MV5BMTYxNWY3MjEtZmNkYy00MmVmLTk3ZGMtNGZkZGUzODBhZTA5XkEyXkFqcGc@._V1_QL75_UX360_.jpg", "art/900446.webp": "https://m.media-amazon.com/images/M/MV5BMTM3NDM5MzY5Ml5BMl5BanBnXkFtZTcwNjExMDUwOA@@._V1_.jpg", "art/900452.webp": "https://m.media-amazon.com/images/M/MV5BZmExOGMxNzMtYjc3MC00OWU5LTg5OTAtNmRhNzBkYzk2ZGE1XkEyXkFqcGc@._V1_.jpg", "art/910010.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/310/775414.jpg", "art/910001.webp": "https://m.media-amazon.com/images/M/MV5BMzM4OTcxNzQtMTQ3OC00ZGVmLWJmNDUtYzczZmU2ZDFmOTdhXkEyXkFqcGc@._V1_.jpg", "art/910131.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/599/1499141.jpg", "art/910166.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/63/157675.jpg", "art/910202.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/557/1394608.jpg", "art/910069.webp": "https://static.tvmaze.com/uploads/images/medium_portrait/600/1500921.jpg"}
const artQueue=[],artChecks=new Map()
let checkingArt=false
function validPoster(url){
 return typeof url==='string'&&/^https:\/\/static\.tvmaze\.com\/uploads\/images\/medium_portrait\/\d+\/\d+\.(jpg|webp|png)$/.test(url)
}
async function refreshPosters(){
 if(checkingArt)return
 checkingArt=true
 while(artQueue.length){
  const {id,finish}=artQueue.shift()
  let record
  const key='wc-poster-'+id
  try{record=JSON.parse(localStorage.getItem(key))}catch{}
  if(!record||!validPoster(record.url)||Date.now()-record.time>=604800000){
   try{
    const show=await api('shows/'+id)
    if(show.id===id&&validPoster(show.image?.medium)){
     record={time:Date.now(),url:show.image.medium}
     try{localStorage.setItem(key,JSON.stringify(record))}catch{}
    }
   }catch{}
   finish(record?.url)
   await new Promise(resolve=>setTimeout(resolve,900))
  }else finish(record.url)
 }
 checkingArt=false
}
function checkPoster(el){
 const index=el.dataset.index,a=catalog[index],asset=artwork[a?.name],id=returningShows[asset?.file]
 if(!id||!el.isConnected||!navigator.onLine)return
 if(!artChecks.has(id)){
  artChecks.set(id,new Promise(finish=>artQueue.push({id,finish})))
  refreshPosters()
 }
 artChecks.get(id).then(url=>{
  if(!validPoster(url)||url===asset.source||!el.isConnected||el.src===url)return
  const replacement=new Image()
  replacement.referrerPolicy='no-referrer'
  replacement.onload=()=>{
   if(replacement.naturalHeight>replacement.naturalWidth&&el.isConnected&&el.dataset.index===index){
    el.dataset.backup=asset.file
    el.referrerPolicy='no-referrer'
    el.src=url
   }
  }
  replacement.src=url
 })
}
document.addEventListener('load',event=>{
 if(event.target.classList?.contains('poster')&&event.target.getAttribute('src')?.startsWith('art/'))checkPoster(event.target)
},true)
for(const [name,asset] of Object.entries(artwork))if(updatedSources[asset.file])asset.source=updatedSources[asset.file]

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
 if((backup?.startsWith('https://')||/^art\/\d+\.webp$/.test(backup))&&backup!==el.getAttribute('src')){el.dataset.backup='';el.src=backup;return}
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
