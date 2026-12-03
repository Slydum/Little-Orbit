(function(){
'use strict';
const W=360,H=500,DAY=86400000,MIN=60000,OFFSET=8*3600000,KEY='little-orbit-world-v4';
const $=id=>document.getElementById(id), clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), money=n=>'◉ '+Math.round(n).toLocaleString('en-PH');
const staff=[
{id:'mira',name:'Mira',role:'Executive assistant',traits:'Organized · frugal · early bird',salary:900,rent:1200,food:22,initial:2450,hair:'#553a39',shirt:'#79ae80',skin:'#f4c69a',home:'miraHome',wake:360,bed:1320},
{id:'alex',name:'Alex',role:'Developer',traits:'Curious · focused · night owl',salary:980,rent:1300,food:25,initial:3010,hair:'#332d38',shirt:'#729ccb',skin:'#e9b98e',home:'alexHome',wake:450,bed:60},
{id:'sage',name:'Sage',role:'Researcher',traits:'Warm · observant · outdoorsy',salary:870,rent:1100,food:20,initial:2610,hair:'#995f40',shirt:'#d5a35f',skin:'#efc39a',home:'sageHome',wake:390,bed:1380}];
const places=[
{id:'hq',name:'Orbit HQ',x:22,y:42,w:150,h:99,door:[97,149],roof:'#718da4',wall:'#dfd5b5',kind:'office'},
{id:'cafe',name:'Comet Café',x:207,y:49,w:122,h:92,door:[268,149],roof:'#bc745e',wall:'#f3d7aa',kind:'cafe'},
{id:'miraHome',name:'Mira’s home',x:20,y:204,w:92,h:78,door:[66,291],roof:'#8d748e',wall:'#ead1b6',kind:'home',resident:'mira'},
{id:'alexHome',name:'Alex’s home',x:134,y:204,w:92,h:78,door:[180,291],roof:'#5f879d',wall:'#dbc9b3',kind:'home',resident:'alex'},
{id:'sageHome',name:'Sage’s home',x:248,y:204,w:92,h:78,door:[294,291],roof:'#b08753',wall:'#e9d6ad',kind:'home',resident:'sage'},
{id:'market',name:'Orbit Market',x:21,y:349,w:107,h:79,door:[74,436],roof:'#bda05c',wall:'#e8cf9e',kind:'market'},
{id:'park',name:'Starlight Park',x:141,y:344,w:94,h:103,door:[187,454],kind:'park'},
{id:'academy',name:'Nova Academy',x:249,y:349,w:91,h:79,door:[295,436],roof:'#718c83',wall:'#e0d3b6',kind:'school'}];
const byId=id=>places.find(p=>p.id===id), person=id=>staff.find(p=>p.id===id)||staff[0];
function clock(ms){const d=new Date(ms+OFFSET);return {day:Math.floor((ms+OFFSET)/DAY),minute:d.getUTCHours()*60+d.getUTCMinutes(),weekday:d.getUTCDay(),date:d.getUTCDate(),hour:d.getUTCHours(),label:d.toLocaleDateString('en-PH',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric'}),time:d.toLocaleTimeString('en-PH',{timeZone:'UTC',hour:'numeric',minute:'2-digit'})};}
function fresh(now){return {last:now,funds:24500,people:Object.fromEntries(staff.map(p=>[p.id,{balance:p.initial,unpaid:0,comfort:0,bonus:0}])),ledger:[],tasks:[],selected:'mira'};}
function load(now){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&Number.isFinite(s.last)&&Number.isFinite(s.funds)&&staff.every(p=>Number.isFinite(s.people?.[p.id]?.balance))&&Array.isArray(s.ledger)&&Array.isArray(s.tasks))return s;}catch(e){}return fresh(now);}
let state=load(Date.now()),selected=person(state.selected).id,activePanel='',interior=null,zoom=1,panX=0,panY=0;
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){$('maptip').textContent='Storage unavailable · progress not saved';}}
function record(at,title,detail){state.ledger.unshift({at,title,detail});state.ledger=state.ledger.slice(0,100);}
function debit(p,amount,at,what){const a=state.people[p.id];const paid=Math.min(Math.max(0,a.balance),amount);a.balance-=paid;a.unpaid+=amount-paid;record(at,p.name+' · '+what,money(paid)+' paid'+(amount>paid?' · '+money(amount-paid)+' outstanding':''));}
function advance(now){
 if(now<=state.last)return;
 const start=Math.max(state.last,now-366*DAY),first=clock(start).day,last=clock(now).day;
 if(start>state.last)record(start,'Catch-up limit','Only the most recent 366 days were simulated.');
 for(let day=first;day<=last;day++){
 const base=day*DAY-OFFSET, d=clock(base), jobs=[];
 for(const p of staff){jobs.push([p.wake+60,()=>debit(p,p.food,base+(p.wake+60)*MIN,'breakfast')],[750,()=>debit(p,p.food+8,base+750*MIN,'lunch')],[1140,()=>debit(p,p.food+5,base+1140*MIN,'dinner')]);if(d.date===1)jobs.push([480,()=>debit(p,p.rent,base+480*MIN,'monthly rent')]);if(d.weekday===6)jobs.push([600,()=>debit(p,45,base+600*MIN,'weekly groceries')]);}
 if(d.weekday>=1&&d.weekday<=5)jobs.push([1020,()=>{state.funds+=1200;record(base+1020*MIN,'Orbit HQ · daily revenue','Simulated client work earned '+money(1200));}]);
 if(d.weekday===5)jobs.push([1021,()=>{for(const p of staff){if(state.funds>=p.salary){state.funds-=p.salary;state.people[p.id].balance+=p.salary;record(base+1021*MIN,p.name+' · payday',money(p.salary)+' received');}else record(base+1021*MIN,p.name+' · payroll missed','Insufficient company funds');}}]);
 jobs.sort((a,b)=>a[0]-b[0]);for(const [m,fn] of jobs){const at=base+m*MIN;if(at>start&&at<=now)fn();}
 }
 state.last=now;save();
}
function routine(p,ms){const t=clock(ms),m=t.minute,work=t.weekday>=1&&t.weekday<=5;
 const sleeping=p.bed<p.wake?(m>=p.bed&&m<p.wake):(m>=p.bed||m<p.wake);
 if(sleeping)return [p.home,'Sleeping',95,94,55];
 if(m<p.wake+45)return [p.home,'Getting ready',72,94,61];
 if(m<p.wake+90)return ['cafe','Breakfast',94,89,72];
 if(work&&m<720)return ['hq','Working',72,78,67];
 if(m<780&&m>=720)return ['cafe','Lunch break',95,73,86];
 if(work&&m<1020)return ['hq','Working',65,65,70];
 if(!work&&m<1020)return [p.id==='alex'?'academy':'park',p.id==='alex'?'Learning':'Relaxing',75,78,85];
 if(m<1080)return [p.id==='sage'?'park':'market',p.id==='sage'?'Walking':'Shopping',58,60,77];
 if(m<1170)return [p.home,'Cooking dinner',89,67,72];
 if(m<1260)return [p.id==='alex'?'academy':p.id==='sage'?'park':p.home,p.id==='alex'?'Studying':p.id==='sage'?'Socializing':'Reading',82,60,84];
 return [p.home,'Winding down',70,45,61];
}
function escape(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
let toastTimer;function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2300);}
function choose(id){selected=person(id).id;state.selected=selected;save();updateHUD();openPanel('life');}
function panel(title,body){$('sheet').innerHTML='<button class="close" aria-label="Close" id="closeSheet">✕</button><h2>'+escape(title)+'</h2>'+body;$('sheet').classList.add('open');$('closeSheet').onclick=closePanel;}
function closePanel(){activePanel='';$('sheet').classList.remove('open');}
function meter(label,val){return '<div>'+escape(label)+' <b>'+Math.round(val)+'%</b><div class="meter"><i style="width:'+clamp(val,0,100)+'%"></i></div></div>';}
function openPanel(type){activePanel=type;const p=person(selected),a=state.people[p.id],r=routine(p,Date.now());
 if(type==='life'){panel(p.name,'<p>'+escape(p.role)+' · '+escape(p.traits)+'</p><div class="notice">'+escape(r[1])+' · '+escape(byId(r[0]).name)+'</div><h3>Needs</h3><div class="needs">'+meter('Food',r[2])+meter('Energy',r[3])+meter('Social',r[4])+meter('Mood',clamp((r[2]+r[3]+r[4])/3+a.comfort+a.bonus,0,100))+'</div><h3>Personal life</h3><div class="row">Home <b>'+escape(byId(p.home).name)+'</b></div><div class="row">Savings <b>'+money(a.balance)+'</b></div><div class="row">Weekly salary <b>'+money(p.salary)+'</b></div><div class="actions"><button id="visit">Visit home</button><button id="bonus">Give bonus · ◉ 120</button><button id="furniture">Furniture · ◉ 180</button></div>');$('visit').onclick=()=>enter(p.home);$('bonus').onclick=()=>spend(120,()=>{a.balance+=120;a.bonus=Math.min(8,a.bonus+2);record(Date.now(),p.name+' · founder bonus',money(120)+' received');},'Bonus paid');$('furniture').onclick=()=>spend(180,()=>{a.comfort=Math.min(12,a.comfort+3);record(Date.now(),p.name+' · home upgrade','Furniture purchased');},'Home upgraded');}
 if(type==='money'){panel('Town economy','<div class="row">Company balance <b>'+money(state.funds)+'</b></div><div class="row">Weekly payroll <b>'+money(staff.reduce((s,p)=>s+p.salary,0))+'</b></div><p>Payday Friday 5:01 PM · rent on the first of each month. All coins are fictional.</p>'+staff.map(p=>'<h3>'+p.name+'</h3><div class="row">Balance <b>'+money(state.people[p.id].balance)+'</b></div><div class="row">Salary / week <b>'+money(p.salary)+'</b></div><div class="row">Rent / month <b>'+money(p.rent)+'</b></div><div class="row">Meal budget / day <b>'+money(p.food*3+13)+'</b></div><div class="row">Outstanding bills <b>'+money(state.people[p.id].unpaid)+'</b></div>').join(''));}
 if(type==='journal'){panel('Town journal','<p>Real-time events are calculated when you return. No server runs in the background.</p>'+(state.ledger.length?state.ledger.slice(0,35).map(e=>'<div class="log"><b>'+escape(e.title)+'</b><br>'+escape(e.detail)+'<small>'+escape(clock(e.at).label+' · '+clock(e.at).time)+'</small></div>').join(''):'<p>Nothing has happened yet. Meals, shopping and paydays will appear here.</p>'));}
 if(type==='work'){panel('Orbit HQ','<div class="notice">Task notebook · tasks are saved locally, not executed by an AI yet.</div><h3>Assign to '+p.name+'</h3><input id="taskText" maxlength="160" placeholder="Write a task..." aria-label="Task description"><div class="actions"><button id="addTask">Add task</button></div><h3>Assignments</h3>'+(state.tasks.length?state.tasks.slice().reverse().map(t=>'<div class="row"><span>'+escape(t.text)+'<br><small>'+escape(person(t.who).name)+' · saved</small></span><button data-remove="'+escape(t.id)+'" aria-label="Remove task">✕</button></div>').join(''):'<p>No tasks assigned.</p>'));$('addTask').onclick=()=>{const text=$('taskText').value.trim();if(!text)return;state.tasks.push({id:String(Date.now()),who:p.id,text});save();openPanel('work');};$('sheet').querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{state.tasks=state.tasks.filter(t=>t.id!==b.dataset.remove);save();openPanel('work');});}
}
function spend(cost,fn,msg){if(state.funds<cost){toast('Not enough company funds');return;}state.funds-=cost;fn();save();updateHUD();openPanel('life');toast(msg);}
function updateHUD(){const t=clock(Date.now());$('day').textContent=t.label+' · '+(t.hour>=18||t.hour<6?'Night':'Day');$('clock').textContent=t.time;$('funds').textContent=money(state.funds);for(const p of staff){const b=$('person-'+p.id);if(b){b.classList.toggle('selected',selected===p.id);b.querySelector('small').textContent=routine(p,Date.now())[1];}}}
function enter(id){interior=id;zoom=1;panX=panY=0;closePanel();$('maptip').textContent='Inside '+byId(id).name+' · tap furniture or residents';}
function town(){interior=null;zoom=1;panX=panY=0;closePanel();$('maptip').textContent='Tap a building or resident';}
const surface=document.createElement('canvas');surface.width=W;surface.height=H;const c=surface.getContext('2d');c.imageSmoothingEnabled=false;
const map=document.createElement('canvas');map.width=W;map.height=H;const g=map.getContext('2d');g.imageSmoothingEnabled=false;
function rect(ctx,x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function poly(ctx,pts,color){ctx.fillStyle=color;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
function ellipse(ctx,x,y,rx,ry,col){ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
function text(ctx,s,x,y,color='#fdf1cc',size=9){ctx.font='bold '+size+'px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(s,Math.round(x),Math.round(y));}
function sign(ctx,s,x,y){ctx.font='bold 8px monospace';const w=Math.ceil(ctx.measureText(s).width)+8;rect(ctx,x-w/2,y-7,w,13,'#534b3a');rect(ctx,x-w/2+1,y-6,w-2,11,'#ead8a5');text(ctx,s,x,y,'#504738',8);}
let seed=47;function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
function tree(ctx,x,y,size=1){const a=artImages.tree;if(a){const n=Math.max(18,Math.round(size*43));ctx.drawImage(a,Math.round(x-n/2),Math.round(y-n+8),n,n);return;}const s=size;ellipse(ctx,x+3*s,y+6*s,11*s,5*s,'#456a44');rect(ctx,x-2*s,y-3*s,4*s,12*s,'#76543a');poly(ctx,[[x-12*s,y-4*s],[x-13*s,y-12*s],[x-8*s,y-21*s],[x-2*s,y-25*s],[x+7*s,y-22*s],[x+12*s,y-15*s],[x+13*s,y-6*s],[x+7*s,y],[x-5*s,y]],'#385d43');poly(ctx,[[x-11*s,y-7*s],[x-10*s,y-16*s],[x-4*s,y-23*s],[x+5*s,y-20*s],[x+10*s,y-13*s],[x+6*s,y-6*s],[x-3*s,y-3*s]],'#5d9458');rect(ctx,x-6*s,y-17*s,5*s,4*s,'#86ad68');rect(ctx,x+2*s,y-12*s,5*s,4*s,'#73a060');}
function flower(ctx,x,y,col){rect(ctx,x,y,1,3,'#456947');rect(ctx,x-1,y-1,3,2,col);rect(ctx,x,y-2,1,1,'#ffe2a2');}
function windowTile(ctx,x,y,w=16,h=13){rect(ctx,x-2,y-2,w+4,h+4,'#91765a');rect(ctx,x,y,w,h,'#577786');rect(ctx,x+1,y+1,w-2,3,'#a8c3c5');rect(ctx,x+w/2-1,y,2,h,'#e9d8b5');rect(ctx,x,y+h/2, w,1,'#e9d8b5');rect(ctx,x-2,y+h+1,w+4,2,'#b6a17e');}
function building(ctx,p){const art=artImages[p.id];if(art){artFit(ctx,art,p.x,p.y-4,p.w,p.h+4);sign(ctx,p.name,p.x+p.w/2,p.y+p.h+12);return;}let {x,y,w,h,roof,wall}=p;const roofH=p.kind==='home'?29:32,fy=y+roofH-4,fh=h-roofH+4;rect(ctx,x+5,y+10,w+4,h+7,'#456647');rect(ctx,x,fy,w,fh,'#77644e');rect(ctx,x+2,fy+2,w-4,fh-4,wall);rect(ctx,x+3,fy+fh-8,w-6,5,'#ad9470');for(let yy=fy+8;yy<fy+fh-9;yy+=11){rect(ctx,x+3,yy,w-6,1,'#c6b18f');}
poly(ctx,[[x-5,fy],[x+5,y+4],[x+w/2,y-7],[x+w-5,y+4],[x+w+5,fy]],'#504c43');poly(ctx,[[x-3,fy-3],[x+7,y+4],[x+w/2,y-5],[x+w-7,y+4],[x+w+3,fy-3]],roof);
for(let i=0;i<4;i++){const ry=y+5+i*6, inset=Math.max(0,12-i*4);rect(ctx,x+inset+3,ry,w-2*inset-6,1,'#ffffff22');for(let xx=x+inset+7+(i%2)*6;xx<x+w-inset-7;xx+=13)rect(ctx,xx,ry+1,1,4,'#36343c30');}
rect(ctx,x-4,fy-3,w+8,4,'#4f4c43');rect(ctx,x+w-22,y-5,10,15,'#85695a');rect(ctx,x+w-24,y-6,14,4,'#aa8874');
const dw=14,dx=x+w/2-dw/2,dy=y+h-23;rect(ctx,dx-2,dy-2,dw+4,25,'#8a7155');rect(ctx,dx,dy,dw,23,'#755d49');rect(ctx,dx+2,dy+2,dw-4,7,'#8fb2b1');rect(ctx,dx+10,dy+13,2,2,'#efc46f');rect(ctx,dx-3,y+h-1,dw+6,4,'#b6a280');rect(ctx,dx-5,y+h+3,dw+10,3,'#d4bd92');
windowTile(ctx,x+11,fy+12,17,15);windowTile(ctx,x+w-28,fy+12,17,15);if(p.kind==='office'){windowTile(ctx,x+40,fy+12,20,15);windowTile(ctx,x+w-60,fy+12,20,15);}
if(p.kind==='cafe'||p.kind==='market'){for(let i=0;i<Math.floor((w-8)/8);i++)rect(ctx,x+4+i*8,fy+2,8,9,i%2?'#f4e2bc':p.kind==='cafe'?'#b45e55':'#a88b4f');rect(ctx,x+4,fy+11,w-8,2,'#7f6b50');}
rect(ctx,x+5,y+h-2,7,6,'#a36d4e');rect(ctx,x+4,y+h-8,9,6,'#69925b');rect(ctx,x+w-12,y+h-2,7,6,'#a36d4e');rect(ctx,x+w-13,y+h-8,9,6,'#69925b');
sign(ctx,p.name,x+w/2,y+h+12);}
function path(ctx,x,y,w,h){rect(ctx,x-2,y-2,w+4,h+4,'#a99b68');rect(ctx,x,y,w,h,'#d0ba8b');for(let yy=y+3;yy<y+h;yy+=9)for(let xx=x+3+(yy%2)*4;xx<x+w-2;xx+=13){rect(ctx,xx,yy,4,1,'#c2a77a');}}
function bench(ctx,x,y){rect(ctx,x,y+7,22,3,'#6b583c');rect(ctx,x+2,y+8,3,6,'#6b583c');rect(ctx,x+17,y+8,3,6,'#6b583c');rect(ctx,x,y,22,5,'#b58b58');rect(ctx,x,y+5,22,3,'#dbb779');}
function drawMap(){rect(g,0,0,W,H,'#7caa67');for(let i=0;i<2400;i++){let x=Math.floor(random()*W),y=Math.floor(random()*H);rect(g,x,y,random()<.15?3:1,1,['#6d995c','#8ab477','#99bb75','#739e60'][Math.floor(random()*4)]);}
path(g,0,162,W,24);path(g,0,310,W,22);path(g,0,460,W,23);path(g,174,147,12,326);path(g,0,162,12,312);path(g,348,162,12,312);
for(const p of places){if(p.kind==='park')continue;path(g,p.door[0]-6,p.y+p.h+5,12,p.y<180?22:p.y<330?28:33);}
for(const p of places){if(p.kind!=='park')building(g,p);}
const park=byId('park');rect(g,park.x+2,park.y+8,park.w-4,park.h-12,'#69965f');ellipse(g,187,392,31,23,'#527d53');ellipse(g,187,389,28,19,'#649fa5');ellipse(g,187,386,25,15,'#82bfc0');rect(g,172,384,12,1,'#c4dfcb');rect(g,191,393,11,1,'#a8d1c5');ellipse(g,170,393,4,2,'#6d9560');ellipse(g,202,383,5,2,'#6d9560');bench(g,176,420);tree(g,152,371,.7);tree(g,222,374,.75);tree(g,148,434,.65);tree(g,223,438,.65);sign(g,'Starlight Park',187,449);
for(const [x,y,s] of [[14,27,.65],[187,35,.8],[341,32,.7],[13,199,.6],[122,199,.65],[236,199,.65],[343,199,.6],[13,345,.6],[137,341,.6],[241,341,.6],[347,345,.6],[18,494,.7],[119,494,.6],[241,495,.6],[344,494,.6]])tree(g,x,y,s);
for(let i=0;i<34;i++){let x=8+Math.floor(random()*344),y=[12,192,337,487][i%4]+Math.floor(random()*5);flower(g,x,y,['#f3d98a','#e2a0aa','#f5ecd1'][i%3]);}
for(let x=22;x<345;x+=28){rect(g,x,12,3,7,'#977a4d');rect(g,x,15,25,2,'#d4bd84');rect(g,x,18,25,2,'#c2a16d');}
text(g,'O R B I T   T O W N',180,25,'#f4e2b2',10);}
function sprite(ctx,p,x,y,frame=0,walking=false){x=Math.round(x);y=Math.round(y);
const a=artImages[p.id+(walking?'_walk':'_idle')];if(a){let dir=3;if(walking){const pose=poses[p.id],next=pose?.route?.[0];if(next){const dx=next[0]-pose.x,dy=next[1]-pose.y;dir=Math.abs(dx)>Math.abs(dy)?(dx>=0?0:2):(dy>=0?3:1);}}const f=dir*6+(walking?frame%6:Math.floor(Date.now()/250)%6);ellipse(ctx,x,y+1,6,2,'#324e3d66');ctx.drawImage(a,f*16,0,16,32,x-8,y-30,16,32);return;}const k=walking?frame%2:0;ellipse(ctx,x,y+2,7,3,'#324e3d88');rect(ctx,x-5,y-6,4,6+k,'#3d4c54');rect(ctx,x+1,y-6,4,7-k,'#3d4c54');rect(ctx,x-6,y-1+k,5,2,'#5c4939');rect(ctx,x+1,y-k,5,2,'#5c4939');rect(ctx,x-6,y-15,12,10,p.shirt);rect(ctx,x-8,y-13,3,6,p.skin);rect(ctx,x+5,y-13,3,6,p.skin);rect(ctx,x-6,y-24,12,11,p.hair);rect(ctx,x-5,y-21,10,9,p.skin);rect(ctx,x-6,y-25,12,4,p.hair);rect(ctx,x-7,y-23,3,6,p.hair);rect(ctx,x-3,y-19,1,2,'#493b37');rect(ctx,x+3,y-19,1,2,'#493b37');rect(ctx,x-1,y-15,3,1,'#b77d66');rect(ctx,x-4,y-12,8,1,'#ffffff35');}
function location(p,ms){const r=routine(p,ms),q=byId(r[0]),i=staff.indexOf(p),m=clock(ms).minute;return {x:q.door[0]+(q.kind==='home'?0:(i-1)*19),y:q.door[1]+(q.kind==='home'?7:10+i*4),r,walk:false};}
const poses={};
function target(p,ms){const q=location(p,ms),old=poses[p.id];if(!old){poses[p.id]={x:q.x,y:q.y,tx:q.x,ty:q.y,route:[],zone:q.r[0]};return poses[p.id];}
if(old.zone!==q.r[0]){old.zone=q.r[0];old.tx=q.x;old.ty=q.y;const roadY=y=>y<200?174:y<340?321:471;old.route=[[old.x,roadY(old.y)],[180,roadY(old.y)],[180,roadY(q.y)],[q.x,roadY(q.y)],[q.x,q.y]];}
return old;}
function walk(p,ms,dt){const q=target(p,ms);let a=q.route[0];if(a){let dx=a[0]-q.x,dy=a[1]-q.y,d=Math.hypot(dx,dy),step=Math.max(0,dt)*.028;if(d<=step){q.x=a[0];q.y=a[1];q.route.shift();}else{q.x+=dx/d*step;q.y+=dy/d*step;}}return q;}
function bed(ctx,x,y,col){rect(ctx,x-2,y-2,49,76,'#89694a');rect(ctx,x,y,45,72,'#e7dabc');rect(ctx,x+3,y+3,39,15,'#fff5da');rect(ctx,x+3,y+22,39,47,col);rect(ctx,x+3,y+26,39,3,'#ffffff55');}
function table(ctx,x,y,w,h){const a=artImages.table;if(a){ctx.drawImage(a,x,y,w,h);return;}rect(ctx,x+3,y+4,w,h,'#9b8057');rect(ctx,x,y,w,h,'#b99161');rect(ctx,x+2,y+2,w-4,3,'#d9b17d');}

const roomHits=[];
function item(ctx,key,x,y,w,h,label,fallback){
 const a=artImages[key];if(a){const s=Math.max(1,Math.min(Math.floor(w/a.width),Math.floor(h/a.height)));const dw=a.width*s,dh=a.height*s;ctx.drawImage(a,Math.round(x+(w-dw)/2),Math.round(y+h-dh),dw,dh);}else if(fallback)fallback();else{rect(ctx,x+3,y+4,w-6,h-4,'#9b8057');rect(ctx,x,y,w-6,h-8,'#b99161');rect(ctx,x+3,y+3,w-12,3,'#d9b17d');}
 if(label)roomHits.push({x,y,w,h,label});
}
function roomLabel(ctx,s,x,y){sign(ctx,s,x,y);}
function seated(ctx,p,x,y){const a=artImages[p.id+'_sit'];if(a){ctx.drawImage(a,18*16,0,16,32,x-8,y-30,16,32);}else sprite(ctx,p,x,y);}
function resident(ctx,p,x,y,activity,sit=false){if(sit)seated(ctx,p,x,y);else sprite(ctx,p,x,y);sign(ctx,p.name,x,y-35);roomHits.push({x:x-16,y:y-37,w:32,h:45,label:activity,person:p.id});}
function computer(ctx,x,y){rect(ctx,x,y,24,17,'#46515b');rect(ctx,x+2,y+2,20,12,'#8ab7b7');rect(ctx,x+5,y+5,11,1,'#cfe0c4');rect(ctx,x+10,y+17,4,3,'#545b58');rect(ctx,x+5,y+20,14,2,'#545b58');rect(ctx,x+1,y+26,23,7,'#d8d5c2');}
function plant(ctx,x,y){item(ctx,'plant',x,y,40,62,'Potted plant',()=>{rect(ctx,x+15,y+39,14,17,'#a97b55');tree(ctx,x+21,y+39,.8);});}
function floor(ctx,kind){const colors={home:['#c8ac80','#b79b72','#ddc89d'],office:['#a1aeb0','#8e9c9d','#cbd7d2'],cafe:['#d0b18d','#b89a77','#f3ddbe'],market:['#c3c9b9','#aab3a0','#dfe2cb'],school:['#b9ad91','#a5987c','#e5dac2']};const [a,b,wall]=colors[kind]||colors.home;
 rect(ctx,0,0,W,H,'#4c6950');rect(ctx,22,48,316,407,'#514b3c');rect(ctx,26,52,308,398,a);
 if(kind==='market'||kind==='office'){for(let y=94;y<449;y+=16)for(let x=28;x<332;x+=16){rect(ctx,x,y,15,15,(Math.floor(x/16)+Math.floor(y/16))%2===0?a:b);}}
 else{for(let y=94;y<449;y+=12){rect(ctx,28,y,304,1,b);for(let x=29+(Math.floor(y/12)%2)*23;x<332;x+=46)rect(ctx,x,y,1,12,b);}}
 rect(ctx,26,52,308,40,wall);rect(ctx,26,88,308,5,'#927752');windowTile(ctx,58,63,39,18);windowTile(ctx,263,63,39,18);
}
function room(ctx,id,ms){const p=byId(id);roomHits.length=0;floor(ctx,p.kind);roomLabel(ctx,p.name,180,36);
 const occupants=staff.filter(s=>routine(s,ms)[0]===id);
 if(p.kind==='home'){
 const who=person(p.resident),a=state.people[who.id],r=routine(who,ms);
 const rug=artImages.smallRug||artImages.rug;if(rug)ctx.drawImage(rug,45,232,138,96);else rect(ctx,45,232,138,96,'#b7a27a');
 rect(ctx,191,101,2,288,'#967951');rect(ctx,194,101,1,288,'#e5cd9d');
 roomLabel(ctx,'Bedroom',105,103);bed(ctx,46,125,who.shirt);roomHits.push({x:44,y:123,w:51,h:76,label:'Bed · sleep and recover energy'});
 item(ctx,'wardrobe',116,116,63,85,'Wardrobe');plant(ctx,140,204);
 roomLabel(ctx,'Living area',110,220);item(ctx,'sofa',45,246,136,55,'Sofa · relax and recharge');item(ctx,'cafeTable',80,310,68,37,'Coffee table');
 if(who.id==='alex'){item(ctx,'studyDesk',51,358,110,50,'Alex’s hobby desk');computer(ctx,83,357);}else{item(ctx,'bookcase',57,348,64,57,who.id==='mira'?'Mira’s reading collection':'Sage’s books and journals');plant(ctx,127,352);}
 roomLabel(ctx,'Kitchen',263,103);rect(ctx,207,122,109,43,'#777970');rect(ctx,210,125,103,36,'#e3d3af');rect(ctx,215,130,29,23,'#a1b5b0');rect(ctx,218,133,23,17,'#638c8f');rect(ctx,269,130,32,23,'#595b54');for(const x of [274,289])for(const y of [135,145])ellipse(ctx,x,y,4,4,'#333d39');rect(ctx,207,165,109,9,'#957c5d');roomHits.push({x:207,y:122,w:109,h:52,label:'Kitchen · cook daily meals'});
 item(ctx,'counter',211,180,96,44,'Kitchen storage');
 roomLabel(ctx,'Dining',263,236);item(ctx,'cafeTable',217,259,93,53,'Dining table');item(ctx,'chair',249,314,31,30,'Dining chair');item(ctx,'food',254,263,23,22,'Meal');
 rect(ctx,202,355,113,59,'#a3b9b2');rect(ctx,205,358,107,53,'#c8dbd0');rect(ctx,211,364,35,39,'#eae8d6');rect(ctx,216,369,25,29,'#b7d0c7');rect(ctx,272,367,30,21,'#f1eedf');rect(ctx,276,370,22,14,'#9dbdb9');roomLabel(ctx,'Bath',261,406);roomHits.push({x:203,y:355,w:113,h:60,label:'Bathroom · getting ready'});
 if(a.comfort){item(ctx,'plant',149,352,34,53,'Purchased decoration');}
 if(r[0]===id){if(r[1]==='Sleeping'){rect(ctx,59,149,19,32,who.shirt);rect(ctx,63,132,12,10,who.skin);rect(ctx,61,130,14,4,who.hair);text(ctx,'z z',87,134,'#554f41',9);roomHits.push({x:45,y:124,w:55,h:75,person:who.id,label:'Sleeping'});}else if(r[1]==='Cooking dinner')resident(ctx,who,257,204,r[1]);else if(r[1]==='Reading'||r[1]==='Winding down')resident(ctx,who,111,294,r[1],true);else resident(ctx,who,244,350,r[1]);}
 else text(ctx,'Resident is out',180,420,'#655a43',10);
 }else if(p.kind==='office'){
 roomLabel(ctx,'Workstations',180,105);staff.forEach((s,i)=>{const x=45+i*97;item(ctx,'desk',x,140,77,68,s.name+'’s workstation');computer(ctx,x+27,151);item(ctx,'chair',x+22,211,32,30,'Office chair');roomLabel(ctx,s.name,x+39,130);if(occupants.includes(s))resident(ctx,s,x+39,239,routine(s,ms)[1],true);});
 roomLabel(ctx,'Meeting room',180,272);item(ctx,'cafeTable',111,299,138,66,'Team meeting table');for(const x of [122,200]){item(ctx,'chair',x,280,31,25,'Meeting chair');item(ctx,'chair',x,369,31,28,'Meeting chair');}plant(ctx,42,322);item(ctx,'bookcase',269,305,50,71,'Office records');roomHits.push({x:111,y:299,w:138,h:66,label:'Team meeting table',panel:'work'});
 }else if(p.kind==='cafe'){
 roomLabel(ctx,'Order counter',180,107);for(const x of [48,128,208])item(ctx,'counter',x,125,80,45,'Café counter');item(ctx,'food',73,121,22,20,'Fresh pastry');item(ctx,'register',241,119,54,47,'Order station');
 for(let i=0;i<4;i++){const x=49+(i%2)*160,y=216+Math.floor(i/2)*100;item(ctx,'cafeTable',x,y,104,49,'Café table');item(ctx,'food',x+42,y+6,21,18,'Food');item(ctx,'chair',x+36,y+52,32,28,'Seat');if(occupants[i])resident(ctx,occupants[i],x+52,y+80,routine(occupants[i],ms)[1],true);}
 plant(ctx,155,183);
 }else if(p.kind==='market'){
 roomLabel(ctx,'Groceries',180,108);for(let i=0;i<3;i++){const x=42+i*100;item(ctx,'shopShelf',x,126,80,66,'Grocery shelf');item(ctx,'shopShelf',x,226,80,66,'Pantry supplies');if(occupants[i])resident(ctx,occupants[i],x+40,219,routine(occupants[i],ms)[1]);}
 roomLabel(ctx,'Checkout',180,328);item(ctx,'counter',83,345,104,58,'Checkout counter');item(ctx,'register',190,344,57,45,'Register');plant(ctx,275,344);
 }else{
 roomLabel(ctx,'Classroom',180,108);item(ctx,'board',112,121,136,65,'Teaching board');item(ctx,'mapWall',268,112,53,35,'World map');for(let i=0;i<4;i++){const x=62+(i%2)*150,y=210+Math.floor(i/2)*88;item(ctx,'studyDesk',x,y,84,57,'Study desk');item(ctx,'chair',x+25,y+58,30,24,'Study chair');if(occupants[i])resident(ctx,occupants[i],x+42,y+78,routine(occupants[i],ms)[1],true);}item(ctx,'bookcase',271,365,47,49,'Reference library');
 }
 rect(ctx,151,425,58,24,'#9d7950');rect(ctx,157,429,46,16,'#c29b6d');text(ctx,'EXIT',180,438,'#f8eccf',9);
}
const ART_KEY='little-orbit-private-art-v1';
let artImages=Object.create(null),artEnabled=false,artBusy=false;
const artKeys=['hq','cafe','market','academy','miraHome','alexHome','sageHome','mira_walk','mira_idle','alex_walk','alex_idle','sage_walk','sage_idle','tree','table','rug'];
async function decodeArt(raw){
 if(typeof raw!=='string'||raw.length>2000000)throw Error('Art file too large.');
 const data=JSON.parse(raw);
 if(data.format!=='little-orbit-art-v1'||!data.images||typeof data.images!=='object')throw Error('Choose the prepared Little Orbit art JSON.');
 const loaded=Object.create(null);
 const optionalArt=["wardrobe","bookcase","sofa","plant","desk","studyDesk","shopShelf","cafeTable","chair","lamp","counter","board","mapWall","food","register","smallRug","mira_sit","alex_sit","sage_sit"];
 await Promise.all(artKeys.concat(optionalArt.filter(k=>Object.prototype.hasOwnProperty.call(data.images,k))).map(async key=>{
 const url=data.images[key];if(typeof url!=='string'||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(url))throw Error('Missing or invalid image: '+key);
 const img=new Image();img.src=url;await img.decode();
 if(img.width<1||img.height<1||img.width>1024||img.height>1024)throw Error('Invalid image dimensions: '+key);
 if(/_(walk|idle|sit)$/.test(key)&&(img.width!==384||img.height!==32))throw Error('Unexpected sprite sheet dimensions: '+key);
 loaded[key]=img;
 }));
 return loaded;
}
function refreshArt(){seed=47;drawMap();$('people').replaceChildren();initPeople();updateHUD();}
async function restoreArt(){try{const raw=localStorage.getItem(ART_KEY);if(raw){artImages=await decodeArt(raw);artEnabled=true;refreshArt();}}catch(e){console.warn('Local art restore failed',e);toast('Saved artwork could not be loaded.');}}
function artPanel(){
 activePanel='art';
 panel('Artwork','<div class="notice">Personal, non-commercial sprite mode. Images stay on this device and are not uploaded to GitHub.</div><p>Pixel art by <a href="https://limezu.itch.io/" target="_blank" rel="noopener noreferrer">LimeZu</a> (Modern Interiors Free, Modern Exteriors, Modern Farm).</p><div class="row">Graphics <b>'+ (artEnabled?'Your sprite pack':'Original drawings') +'</b></div><h3>Import personal artwork</h3><input id="artFile" type="file" accept=".json,application/json" aria-label="Import Little Orbit artwork"><p id="artStatus">Select the updated Little Orbit interior artwork JSON from Files. It includes the town graphics too. Your world and finances will stay unchanged.</p><div class="actions"><button id="removeArt">Use original graphics</button></div>');
 $('artFile').onchange=async e=>{
 const file=e.target.files?.[0];if(!file||artBusy)return;artBusy=true;
 const message=$('artStatus');message.textContent='Loading your graphics…';
 try{if(file.size>2000000)throw Error('Art file too large.');const raw=await file.text();const loaded=await decodeArt(raw);try{localStorage.setItem(ART_KEY,raw);}catch(err){throw Error('Not enough browser storage.');}
 artImages=loaded;artEnabled=true;refreshArt();if(activePanel==='art')closePanel();toast('Personal artwork loaded');
 }catch(err){message.textContent=err.message||'Could not import artwork';}finally{artBusy=false;}
 };
 $('removeArt').onclick=()=>{try{localStorage.removeItem(ART_KEY);}catch(e){}artImages=Object.create(null);artEnabled=false;refreshArt();closePanel();toast('Original artwork restored');};
}
function artFit(ctx,img,x,y,w,h){const s=Math.min(w/img.width,h/img.height),dw=Math.max(1,Math.round(img.width*s)),dh=Math.max(1,Math.round(img.height*s));ctx.drawImage(img,Math.round(x+(w-dw)/2),Math.round(y+h-dh),dw,dh);}

let lastFrame=0;
function draw(ms,dt){c.setTransform(1,0,0,1,0,0);rect(c,0,0,W,H,'#45694d');c.save();c.translate(W/2+panX,H/2+panY);c.scale(zoom,zoom);c.translate(-W/2,-H/2);if(interior)room(c,interior,ms);else{c.drawImage(map,0,0);const actors=staff.map(p=>({p,q:walk(p,ms,dt)})).sort((a,b)=>a.q.y-b.q.y);for(const {p,q} of actors){if(p.id===selected){ellipse(c,q.x,q.y+1,10,5,'#f7d786');ellipse(c,q.x,q.y+1,8,3,'#627d4e');}sprite(c,p,q.x,q.y,Math.floor(ms/160),q.route.length>0);if(p.id===selected)sign(c,p.name,q.x,q.y-31);}
const h=clock(ms).hour;const darkness=h>=19||h<5?.43:h>=17||h<7?.20:0;if(darkness){rect(c,0,0,W,H,'rgba(28,39,82,'+darkness+')');for(const p of places.filter(p=>p.kind!=='park')){rect(c,p.x+12,p.y+44,15,12,'#f1cd7b99');rect(c,p.x+p.w-27,p.y+44,15,12,'#f1cd7b99');}}
}c.restore();}
function portrait(p){const a=document.createElement('canvas');a.width=27;a.height=34;a.className='portrait';sprite(a.getContext('2d'),p,13,29);return a;}
function initPeople(){for(const p of staff){const b=document.createElement('button');b.className='person';b.id='person-'+p.id;b.appendChild(portrait(p));const d=document.createElement('div');d.innerHTML='<strong>'+p.name+'</strong><small></small>';b.appendChild(d);b.onclick=()=>choose(p.id);$('people').appendChild(b);}}
function constrain(){panX=clamp(panX,-W*(zoom-1)/2,W*(zoom-1)/2);panY=clamp(panY,-H*(zoom-1)/2,H*(zoom-1)/2);}
function zoomBy(v){zoom=clamp(v,1,3);constrain();}
function hit(x,y){x=(x-W/2-panX)/zoom+W/2;y=(y-H/2-panY)/zoom+H/2;if(interior){if(y>425&&x>145&&x<215){town();return;}const h=roomHits.slice().reverse().find(h=>h.person&&x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h)||roomHits.slice().reverse().find(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h);if(h){if(h.person)choose(h.person);else if(h.panel)openPanel(h.panel);else toast(h.label);}return;}for(const p of staff){const q=poses[p.id];if(q&&Math.abs(x-q.x)<12&&y>q.y-31&&y<q.y+8){choose(p.id);return;}}for(const p of places){if(x>=p.x-4&&x<=p.x+p.w+4&&y>=p.y-8&&y<=p.y+p.h+12){if(p.kind==='park'){toast('Starlight Park · residents relax here');return;}enter(p.id);return;}}}
function attach(canvas){const fingers=new Map();let gesture=false,origin=null,prevDistance=0;const point=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];};canvas.style.touchAction='none';canvas.addEventListener('pointerdown',e=>{e.preventDefault();const p=point(e);fingers.set(e.pointerId,p);try{canvas.setPointerCapture(e.pointerId);}catch(err){}if(fingers.size===1){origin=p;gesture=false;}else{gesture=true;const a=[...fingers.values()];prevDistance=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);}});canvas.addEventListener('pointermove',e=>{if(!fingers.has(e.pointerId))return;const p=point(e),prev=fingers.get(e.pointerId);fingers.set(e.pointerId,p);if(fingers.size>=2){const a=[...fingers.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(prevDistance>0)zoomBy(zoom*d/prevDistance);prevDistance=d;gesture=true;}else{if(origin&&Math.hypot(p[0]-origin[0],p[1]-origin[1])>4)gesture=true;if(gesture){panX+=p[0]-prev[0];panY+=p[1]-prev[1];constrain();}}});function up(e,cancel){if(!fingers.has(e.pointerId))return;const p=point(e);if(!cancel&&!gesture&&fingers.size===1)hit(...p);fingers.delete(e.pointerId);if(fingers.size===0){origin=null;prevDistance=0;}}canvas.addEventListener('pointerup',e=>up(e,false));canvas.addEventListener('pointercancel',e=>up(e,true));canvas.addEventListener('wheel',e=>{e.preventDefault();zoomBy(zoom*(e.deltaY<0?1.12:.89));},{passive:false});}
function fallback(){const el=$('game');el.replaceChildren(surface);function fit(){const r=el.getBoundingClientRect(),s=Math.min(r.width/W,r.height/H);surface.style.width=Math.floor(W*s)+'px';surface.style.height=Math.floor(H*s)+'px';}fit();window.addEventListener('resize',fit);attach(surface);let prev=performance.now();function frame(t){draw(Date.now(),Math.min(t-prev,100));prev=t;requestAnimationFrame(frame);}requestAnimationFrame(frame);}
function startGame(){if(!window.Phaser){fallback();return;}try{new Phaser.Game({type:Phaser.CANVAS,parent:'game',width:W,height:H,pixelArt:true,antialias:false,backgroundColor:'#45694d',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:{create(){draw(Date.now(),0);this.textures.addCanvas('town-surface',surface);this.add.image(0,0,'town-surface').setOrigin(0);attach(this.game.canvas);},update(time,delta){if(time-lastFrame<35)return;const dt=Math.min(100,time-lastFrame);lastFrame=time;draw(Date.now(),dt);}}});}catch(e){console.warn(e);fallback();}}
drawMap();initPeople();advance(Date.now());updateHUD();startGame();restoreArt();$('art').onclick=artPanel;
$('plus').onclick=()=>zoomBy(zoom+.35);$('minus').onclick=()=>zoomBy(zoom-.35);$('reset').onclick=()=>{zoom=1;panX=panY=0;};$('town').onclick=town;for(const t of ['life','work','money','journal'])$(t).onclick=()=>openPanel(t);
function sync(){advance(Date.now());updateHUD();}
setInterval(sync,15000);setInterval(updateHUD,1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync();else save();});window.addEventListener('pagehide',save);
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(console.warn));
})();