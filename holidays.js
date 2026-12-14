// Gregorian Easter, Meeus/Jones/Butcher.
function easterSunday(y){
 const f=Math.floor,a=y%19,b=f(y/100),c=y%100,d=f(b/4),e=b%4,g=f((b-f((b+8)/25)+1)/3)
 const h=(19*a+b-d-g+15)%30,l=(32+2*e+2*f(c/4)-h-c%4)%7,m=f((a+11*h+22*l)/451)
 const n=h+l-7*m+114
 return new Date(y,f(n/31)-1,n%31+1,12)
}
function holidays(y){
 const at=(month,day)=>new Date(y,month-1,day,12)
 const sunday=(month,n)=>at(month,1+(7-at(month,1).getDay())%7+7*(n-1))
 const easter=easterSunday(y);const spring=at(3,25);if(Math.abs(easter-spring)<6*86400000)spring.setDate(10)
 return {N:at(1,1),W:at(1,15),V:at(2,14),S:at(3,17),P:spring,A:at(4,1),E:easter,D:at(4,22),M:sunday(5,2),U:at(6,10),R:sunday(6,3),J:at(7,4),B:at(9,1),F:at(9,25),H:at(10,31),T:at(11,22+(11-at(11,1).getDay())%7),C:at(12,25),Y:at(12,31)}
}
function occasion(d){
 const dates=holidays(d.getFullYear())
 const diff=k=>Math.round((dates[k]-d)/86400000)
 if(diff('Y')===0)return 'YNW'
 if(diff('E')===0)return diff('A')===0?'EAP':diff('D')===0?'EDP':'EP'
 if(diff('A')===0)return 'AP'
 if(diff('D')===0)return 'DP'
 for(let [key,days,rest] of [['S',4,'P'],['E',5,'P'],['M',2,'P'],['R',2,'U']]){
 if(diff(key)>=0&&diff(key)<=days)return key+rest
 }
 return ''
}
function refreshJumps(y){
 const menu=$('jump')
 const dates=holidays(y)
 for(let k of ['A','D'])if(+dates[k]===+dates.E)delete dates[k]
 menu.innerHTML='<option value="">Jump to holiday</option>'+Object.entries(dates).sort((a,b)=>a[1]-b[1]).map(([k,d])=>'<option value="'+iso(d)+'">'+labels[k]+' · '+d.toLocaleDateString('en-US',{month:'short',day:'numeric'})+'</option>').join('')
}
$('jump').onchange=()=>{if($('jump').value){$('date').value=$('jump').value;$('date').onchange()}}
