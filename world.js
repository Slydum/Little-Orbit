(function(){
'use strict';
let W=360,H=496;const KEY='little-orbit-office-save-v1',ART='little-orbit-office-art-v1',OLDART='little-orbit-private-art-v1';
const $=id=>document.getElementById(id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const staff=[{id:'mira',name:'Mira',role:'Executive assistant',traits:'Organized · thoughtful · proactive',color:'#81ab8e',hair:'#765243',desk:[134,237],intro:'Schedules, reminders and priorities.'},{id:'alex',name:'Alex',role:'Software developer',traits:'Curious · focused · practical',color:'#7da2c2',hair:'#403b40',desk:[212,237],intro:'Code, debugging and GitHub projects.'},{id:'sage',name:'Sage',role:'Researcher',traits:'Analytical · observant · resourceful',color:'#d6ac75',hair:'#946b43',desk:[134,329],intro:'Research, comparisons and opportunities.'}];
const person=id=>staff.find(p=>p.id===id)||staff[0],esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function read(k){try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}}
function load(){const a=read(KEY);if(a&&Array.isArray(a.tasks)&&a.notes&&a.messages)return a;const old=read('little-orbit-world-v4');return {selected:'mira',tasks:Array.isArray(old?.tasks)?old.tasks.filter(t=>t&&typeof t.text==='string').map((t,i)=>({id:'migrated-'+i,who:person(t.who).id,text:t.text,done:false})):[],notes:{mira:'',alex:'',sage:''},messages:{mira:[],alex:[],sage:[]}};}
let state=load(),selected=person(state.selected).id,active='',images={},zoom=1,panX=0,panY=0;
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){toast('Storage unavailable. Changes may not be saved.');}}
function clock(){const d=new Date(Date.now()+8*3600000);return {minute:d.getUTCHours()*60+d.getUTCMinutes(),date:d.toLocaleDateString('en-PH',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric'}),time:d.toLocaleTimeString('en-PH',{timeZone:'UTC',hour:'numeric',minute:'2-digit'})};}
function activity(p){if(referenceMode())return {label:'Available',at:referenceDesk(p),zone:'desk'};const m=clock().minute,i=staff.indexOf(p);if(m>=720+i*10&&m<735+i*10)return {label:'On break · simulated',at:[[55,443],[123,482],[148,480]][i],zone:'break'};if(m>=900&&m<915)return {label:'Team meeting · simulated',at:[[240,116],[270,116],[317,116]][i],zone:'meeting'};return {label:'Available',at:p.desk,zone:'desk'};}
let timer;function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('show'),2100);}
function panel(name,body){$('sheet').innerHTML='<button id="closeSheet" class="close" aria-label="Close">✕</button><h2>'+esc(name)+'</h2>'+body;$('sheet').classList.add('open');$('closeSheet').onclick=close;decoratePanel();}
function close(){active='';$('sheet').classList.remove('open');}
function select(id,tab='team'){selected=person(id).id;state.selected=selected;save();hud();open(tab);}
const tabs=()=>'<div class="tabs"><button data-tab="team">Profile</button><button data-tab="work">Tasks</button><button data-tab="chat">Chat</button><button data-tab="memory">Memory</button><button data-tab="appearance">Appearance</button></div>';
function switcher(){return '<div class="tabs">'+staff.map(p=>'<button data-person="'+p.id+'" '+(p.id===selected?'':'class="secondary"')+'>'+p.name+'</button>').join('')+'</div>';}
function bindTabs(){document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>open(b.dataset.tab));document.querySelectorAll('[data-person]').forEach(b=>b.onclick=()=>select(b.dataset.person,active));}
function open(type){active=type;const p=person(selected),tasks=state.tasks.filter(t=>t.who===selected);
 if(type==='team'){panel(p.name+' · '+p.role,switcher()+tabs()+'<p>'+esc(p.traits)+'</p><div class="notice">'+esc(p.intro)+'<br>Local prototype · '+esc(activity(p).label)+'</div><h3>Assignments</h3><div class="row">Open tasks <b>'+tasks.filter(t=>!t.done).length+'</b></div><div class="row">Marked complete <b>'+tasks.filter(t=>t.done).length+'</b></div><p>Employees are simulated. AI execution is not connected yet.</p>');}
 else if(type==='work'){panel('Task notebook',switcher()+tabs()+'<p>Assign a task to '+p.name+'. Completion is manual until AI is connected.</p><input id="task" maxlength="300" placeholder="New assignment" aria-label="New assignment"><div class="actions"><button id="add">Assign task</button></div><h3>'+p.name+'’s tasks</h3>'+(tasks.length?tasks.slice().reverse().map(t=>'<div class="row"><span>'+esc(t.text)+'<br><small>'+(t.done?'Marked complete':'Assigned')+'</small></span><button data-toggle="'+esc(t.id)+'">'+(t.done?'Reopen':'Done')+'</button><button data-delete="'+esc(t.id)+'" aria-label="Delete task">✕</button></div>').join(''):'<p>No assignments yet.</p>'));$('add').onclick=()=>{const v=$('task').value.trim();if(!v)return;state.tasks.push({id:Date.now()+'-'+Math.random().toString(36).slice(2,7),who:selected,text:v,done:false});save();hud();open('work');};document.querySelectorAll('[data-toggle]').forEach(b=>b.onclick=()=>{const t=state.tasks.find(t=>t.id===b.dataset.toggle);if(t)t.done=!t.done;save();hud();open('work');});document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{state.tasks=state.tasks.filter(t=>t.id!==b.dataset.delete);save();hud();open('work');});}
 else if(type==='chat'){panel('Chat with '+p.name,switcher()+tabs()+'<div class="notice">Draft messages are saved on this device. No AI is connected, so replies are not generated.</div>'+((state.messages[selected]||[]).slice(-30).map(s=>'<div class="message"><b>You · saved draft</b><br>'+esc(s)+'</div>').join(''))+'<textarea id="msg" maxlength="4000" aria-label="Message draft" placeholder="Write a message…"></textarea><div class="actions"><button id="send">Save message</button></div>');$('send').onclick=()=>{const v=$('msg').value.trim();if(!v)return;const a=state.messages[selected]||(state.messages[selected]=[]);a.push(v);save();open('chat');};}
 else if(type==='memory'){panel(p.name+' · Memory',switcher()+tabs()+'<p>Keep instructions, preferences or useful context here. These are local notes, not an AI memory system yet.</p><textarea id="note" maxlength="12000" aria-label="Employee notes">'+esc(state.notes[selected]||'')+'</textarea><div class="actions"><button id="saveNote">Save notes</button></div>');$('saveNote').onclick=()=>{state.notes[selected]=$('note').value;save();toast('Notes saved');};}
 else if(type==='appearance'){editor();}
 else if(type==='settings'){panel('Office settings','<div class="notice">Little Orbit v0.8.2 · Modern interface</div><p>The approved office map is unchanged. Import the updated character kit to add your founder’s original seated sprite at the executive desk.</p><div class="actions"><button data-tab="appearance">Character creator</button></div><div class="row">Graphics <b>'+(referenceMode()?'Original LimeZu office':images.office_map?'Previous office layout':'Default office')+'</b></div><p>Import the original office artwork bundle (v3), extracted from the supplied Office Design 2 project. Your assignments and notes will not be reset.</p><input type="file" id="artFile" accept=".json,application/json" aria-label="Import personal office graphics"><p id="artStatus"></p><div class="actions"><button id="remove">Use default graphics</button></div><p>Artwork: Modern Office Revamped and Modern Interiors by LimeZu. Imported graphics remain on this device.</p>'+uiSettings());bindUISettings();$('artFile').onchange=async e=>{const f=e.target.files?.[0];if(!f)return;const msg=$('artStatus');try{if(f.size>2e6)throw Error('File too large');const raw=await f.text(),a=await decode(raw,true);localStorage.setItem(ART,raw);applyArt(a);close();toast('Office artwork imported');}catch(err){msg.textContent=err.message||'Import failed';}};$('remove').onclick=()=>{try{localStorage.removeItem(ART);}catch(e){}applyArt({});close();toast('Default graphics restored');};}
 bindTabs();
}
async function decode(raw,requireMap){const d=JSON.parse(raw);if(!['little-orbit-office-v3','little-orbit-office-v2','little-orbit-office-v1','little-orbit-art-v1'].includes(d.format)||!d.images)throw Error('Choose the Little Orbit artwork JSON');const out={};const keys=['office_map',...staff.flatMap(p=>[p.id+'_idle',p.id+'_walk',p.id+'_sit'])];await Promise.all(keys.filter(k=>d.images[k]).map(async k=>{const u=d.images[k];if(typeof u!=='string'||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(u))throw Error('Invalid image');const im=new Image();im.src=u;await im.decode();if(k==='office_map'){if(!((im.width===360&&im.height===496)||(im.width===256&&im.height===272))){if(!requireMap&&im.width===360&&im.height===416)return;throw Error('Choose a supported office artwork bundle.');}}else if(im.width!==384||im.height!==32)throw Error('Unexpected image size: '+k);out[k]=im;}));if(requireMap&&!out.office_map)throw Error('Please import the new office bundle');return out;}
async function restore(){try{const raw=localStorage.getItem(ART)||localStorage.getItem(OLDART);if(raw){applyArt(await decode(raw,false));}}catch(e){toast('Previous artwork could not load. Import the office bundle.');}}
const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;$('game').appendChild(canvas);
function rect(ctx,x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function label(ctx,s,x,y){ctx.font='bold 8px monospace';ctx.textAlign='center';ctx.textBaseline='middle';let w=Math.ceil(ctx.measureText(s).width)+8;rect(ctx,x-w/2,y-6,w,12,'#28343bdd');ctx.fillStyle='#f9efd8';ctx.fillText(s,x,y);}
function defaultMap(){rect(c,0,0,W,H,'#242d36');for(const [x,y,w,h,f] of [[8,8,172,124,'#ae9f8b'],[180,8,172,124,'#b6bfbd'],[8,132,344,236,'#b2b9b6'],[8,368,172,120,'#b8b1a3'],[180,368,172,120,'#b6bfbd']]){rect(c,x,y,w,h,'#49495c');rect(c,x+4,y+16,w-8,h-20,f);rect(c,x+4,y+4,w-8,10,'#c7c4d5');for(let yy=y+20;yy<y+h-5;yy+=16)for(let xx=x+5;xx<x+w-8;xx+=16){rect(c,xx,yy,12,1,'#89928a55');}}function desk(x,y,r,i){rect(c,x-2,y-17,68,21,'#64667d');rect(c,x,y-14,64,17,'#c4c3d0');rect(c,x,y,64,32,'#7d6c56');rect(c,x+2,y+1,60,27,r?'#8a8981':'#c4ac85');rect(c,x+8,y+3,19,13,'#4a5262');rect(c,x+10,y+5,15,9,'#80aeb9');rect(c,x+8,y+19,19,4,'#e2d9cb');if(i%3===2){rect(c,x+30,y+2,16,13,'#4a5262');rect(c,x+32,y+4,12,9,'#80aeb9');}else{rect(c,x+41,y+2,12,10,'#e1dfd1');rect(c,x+44,y+7,12,10,'#f1e9d7');}rect(c,x+43,y+19,9,6,'#617482');rect(c,x+24,y+34,16,23,'#515c69');rect(c,x+26,y+36,12,12,'#6d7782');rect(c,x-2,y-17,2,49,'#49495c');rect(c,x+64,y-17,2,49,'#49495c');}for(let r=0;r<2;r++)[24,102,180,258].forEach((x,i)=>desk(x,r?276:184,r,i));for(const x of [24,65,115,155,205,248,285]){rect(c,x,141,22,14,'#7a7b8b');rect(c,x+2,143,18,10,'#e6e1cf');rect(c,x+4,146,13,2,'#8da7a8');}rect(c,58,49,60,37,'#b49773');rect(c,83,56,22,15,'#4a5262');rect(c,82,90,17,20,'#515c69');rect(c,222,52,80,42,'#b49773');for(const x of [236,267]){rect(c,x,36,13,13,'#536573');rect(c,x,100,13,13,'#536573');}rect(c,86,395,73,34,'#7b9195');rect(c,20,392,18,42,'#8a9698');rect(c,44,390,24,41,'#566570');rect(c,236,406,60,37,'#b49773');rect(c,260,414,22,15,'#4a5262');rect(c,260,449,16,20,'#515c69');for(const x of [145,201]){rect(c,x,128,28,24,'#b2b9b6');rect(c,x,364,28,24,'#b2b9b6');}}
// The supplied sitting sheets have only left/right frames. Use a rear-facing idle
// upper-body pose for north-facing desk chairs instead of indexing a nonexistent direction.

const KIT_DB='little-orbit-character-kit-v1',LAYER_ORDER=['body','eyes','outfit','hair','accessory'],CATEGORIES=[...LAYER_ORDER,'preset'];
const CAT_LABEL={body:'Body / skin tone',eyes:'Eyes',outfit:'Outfit',hair:'Hair style / color',accessory:'Accessory',preset:'Ready-made character'};
const DEFAULT_LOOK={body:0,eyes:0,outfit:0,hair:0,accessory:-1,preset:-1};
let kit=null,customSprites={},founderSprite=null,draftLook=null,previewDir=3,previewWalk=false,kitLoading=false;
function kitStorage(mode,value){
 return new Promise((resolve,reject)=>{
 if(!window.indexedDB){reject(Error('This browser does not support saved character artwork.'));return;}
 const req=indexedDB.open(KIT_DB,1);
 req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('art'))req.result.createObjectStore('art');};
 req.onerror=()=>reject(req.error||Error('Could not open character storage'));
 req.onsuccess=()=>{const db=req.result;let tx;try{tx=db.transaction('art',mode==='get'?'readonly':'readwrite');const store=tx.objectStore('art');const q=mode==='get'?store.get('kit'):mode==='delete'?store.delete('kit'):store.put(value,'kit');let result;q.onsuccess=()=>{result=q.result;};tx.oncomplete=()=>{db.close();resolve(result);};tx.onerror=()=>{db.close();reject(tx.error||Error('Character storage failed'));};tx.onabort=()=>{db.close();reject(tx.error||Error('Character storage interrupted'));};}catch(e){db.close();reject(e);}};
 });
}
async function decodeKit(raw){
 if(typeof raw!=='string'||raw.length>5000000)throw Error('Choose the prepared character kit (under 5 MB).');
 const d=JSON.parse(raw);
 if(d.format!=='little-orbit-character-kit-v1'||!Array.isArray(d.pages)||d.pages.length<1||d.pages.length>32||!d.categories)throw Error('Choose the Little Orbit character kit JSON, not the office map.');
 const pages=await Promise.all(d.pages.map(async u=>{if(typeof u!=='string'||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(u))throw Error('Invalid character image');const im=new Image();im.src=u;await im.decode();if(im.width!==384||im.height<64||im.height>1536||im.height%64)throw Error('Unexpected character image dimensions');return im;}));
 for(const cat of CATEGORIES){const list=d.categories[cat];if(!Array.isArray(list)||!list.length||list.length>300)throw Error('Invalid '+cat+' options');for(const o of list){if(!o||typeof o.name!=='string'||o.name.length>100||!Number.isInteger(o.page)||!pages[o.page]||!Number.isInteger(o.y)||o.y<0||o.y%64||o.y+64>pages[o.page].height)throw Error('Invalid character layer');}}
 let founderSit=null;
 if(d.founderSit!==undefined){const u=d.founderSit;if(typeof u!=='string'||u.length>100000||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(u))throw Error('Invalid founder seated artwork');founderSit=new Image();founderSit.src=u;await founderSit.decode();if(founderSit.width!==96||founderSit.height!==32)throw Error('Unexpected founder sprite dimensions');}
 return {pages,categories:d.categories,founderSit};
}
function normalizeLook(look,k=kit){
 const out={...DEFAULT_LOOK};for(const cat of CATEGORIES){const value=look?.[cat],len=k?.categories[cat]?.length||0,min=cat==='preset'||cat==='accessory'?-1:0;if(Number.isInteger(value)&&value>=min&&value<len)out[cat]=value;}return out;
}
function lookLayers(look,k=kit){const l=normalizeLook(look,k);return l.preset>=0?[k.categories.preset[l.preset]]:LAYER_ORDER.filter(cat=>l[cat]>=0).map(cat=>k.categories[cat][l[cat]]);}
function makeSpriteSheet(look,k=kit){
 const idle=document.createElement('canvas'),walk=document.createElement('canvas');idle.width=walk.width=384;idle.height=walk.height=32;
 const a=idle.getContext('2d'),b=walk.getContext('2d');a.imageSmoothingEnabled=b.imageSmoothingEnabled=false;
 for(const o of lookLayers(look,k)){const img=k.pages[o.page];for(let dir=0;dir<4;dir++)for(let frame=0;frame<6;frame++)a.drawImage(img,dir*16,o.y,16,32,(dir*6+frame)*16,0,16,32);b.drawImage(img,0,o.y+32,384,32,0,0,384,32);}
 return {idle,walk};
}
function rebuildCustom(){customSprites={};founderSprite=null;if(kit){founderSprite=makeSpriteSheet({body:6,eyes:0,outfit:10,hair:59,accessory:68,preset:-1});for(const p of staff){if(state.appearances?.[p.id])customSprites[p.id]=makeSpriteSheet(state.appearances[p.id]);}}people();}
async function restoreKit(){try{const raw=await kitStorage('get');if(raw){kit=await decodeKit(raw);rebuildCustom();if(active==='appearance')open('appearance');}}catch(e){console.warn('Character kit restore:',e);}}
function editor(){
 const p=person(selected);
 panel('Edit '+p.name+'’s appearance',switcher()+tabs()+'<p>Character art by <a href="https://limezu.itch.io/" target="_blank" rel="noopener noreferrer">LimeZu</a> · Modern Interiors. All artwork stays on this device.</p>'+
 (!kit?'<div class="notice">Import your personal character kit once. It is separate from the office map and will not replace it.</div><input type="file" id="kitFile" accept=".json,application/json" aria-label="Import character kit"><p id="kitStatus"></p>':
 '<div class="appearancePreview"><canvas id="appearanceCanvas" width="80" height="96" aria-label="Character preview"></canvas><div><b id="previewMode">Front view</b><div class="tabs"><button id="rotate">Turn</button><button id="walkPreview">Walk</button></div></div></div><p>Choose a ready-made character, or build one layer by layer.</p><div id="lookOptions"></div><div class="actions"><button id="randomLook">Randomize</button><button id="applyLook">Save appearance</button><button id="resetLook" class="secondary">Use original sprite</button></div><p id="kitStatus"></p><details><summary>Character kit</summary><p>'+kit.categories.preset.length+' presets and '+LAYER_ORDER.reduce((n,c)=>n+kit.categories[c].length,0)+' customization layers installed.</p><input type="file" id="kitFile" accept=".json,application/json" aria-label="Replace character kit"></details>'));
 $('kitFile').onchange=async e=>{const f=e.target.files?.[0];if(!f||kitLoading)return;kitLoading=true;const status=$('kitStatus');status.textContent='Importing artwork…';try{if(f.size>5000000)throw Error('Character kit is too large.');const raw=await f.text(),next=await decodeKit(raw);await kitStorage('put',raw);kit=next;rebuildCustom();if(active==='appearance')open('appearance');toast('Character kit installed');}catch(err){status.textContent=err.message||'Import failed';}finally{kitLoading=false;}};
 if(!kit)return;
 draftLook=normalizeLook(state.appearances?.[p.id]);previewDir=3;previewWalk=false;
 function options(){const root=$('lookOptions');root.replaceChildren();for(const cat of ['preset',...LAYER_ORDER]){const row=document.createElement('label');row.className='appearanceRow';const caption=document.createElement('span');caption.textContent=CAT_LABEL[cat];row.appendChild(caption);const control=document.createElement('select');control.setAttribute('aria-label',CAT_LABEL[cat]);const values=kit.categories[cat];if(cat==='accessory'||cat==='preset'){const option=document.createElement('option');option.value='-1';option.textContent=cat==='preset'?'Custom layers':'None';control.appendChild(option);}values.forEach((v,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=v.name;control.appendChild(o);});control.value=String(draftLook[cat]);control.onchange=()=>{draftLook[cat]=Number(control.value);if(cat!=='preset'&&draftLook.preset!==-1){draftLook.preset=-1;options();}previewSheet=makeSpriteSheet(draftLook);paintPreview();};row.appendChild(control);root.appendChild(row);}}
 options();previewSheet=makeSpriteSheet(draftLook);paintPreview();
 $('rotate').onclick=()=>{previewDir=(previewDir+1)%4;paintPreview();};
 $('walkPreview').onclick=()=>{previewWalk=!previewWalk;$('walkPreview').textContent=previewWalk?'Stand':'Walk';paintPreview();};
 $('randomLook').onclick=()=>{draftLook={...DEFAULT_LOOK};for(const cat of LAYER_ORDER){const len=kit.categories[cat].length;draftLook[cat]=cat==='accessory'&&Math.random()<.65?-1:Math.floor(Math.random()*len);}options();previewSheet=makeSpriteSheet(draftLook);paintPreview();};
 $('applyLook').onclick=()=>{state.appearances=state.appearances||{};state.appearances[p.id]={...draftLook};customSprites[p.id]=makeSpriteSheet(draftLook);save();people();close();toast(p.name+'’s appearance saved');};
 $('resetLook').onclick=()=>{if(state.appearances)delete state.appearances[p.id];delete customSprites[p.id];save();people();close();toast('Original sprite restored');};
}
let previewSheet=null;
function paintPreview(){const cv=$('appearanceCanvas');if(active!=='appearance'||!cv||!previewSheet)return;const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,80,96);const frame=previewDir*6+(previewWalk?Math.floor(Date.now()/140)%6:0);ctx.drawImage(previewWalk?previewSheet.walk:previewSheet.idle,frame*16,0,16,32,16,0,48,96);$('previewMode').textContent=['Right','Back','Left','Front'][previewDir]+' · '+(previewWalk?'walking':'standing');}
setInterval(paintPreview,140);

function sprite(ctx,p,x,y,walk=false,dir=3,seat=false){
 x=Math.round(x);y=Math.round(y);
 if(seat&&!walk){
  const rear=customSprites[p.id]?.idle||images[p.id+'_idle'];
  if(rear){const frame=6+(Math.floor(Date.now()/600)%6);
   // Keep the lower chair visible. The original idle pose's feet are clipped.
   ctx.drawImage(rear,frame*16,0,16,26,x-8,y-31,16,26);return;
  }
  rect(ctx,x-6,y-23,12,12,p.hair);
  rect(ctx,x-5,y-11,10,8,p.color);return;
 }
 const sheet=customSprites[p.id]?.[walk?'walk':'idle']||images[p.id+(walk?'_walk':'_idle')]||images[p.id+'_idle'];
 if(sheet){const frame=clamp(dir,0,3)*6+(Math.floor(Date.now()/(walk?140:280))%6);
  ctx.drawImage(sheet,frame*16,0,16,32,x-8,y-30,16,32);return;
 }
 rect(ctx,x-6,y-24,12,12,p.hair);
 if(dir!==1)rect(ctx,x-5,y-20,10,9,'#e8bd98');
 rect(ctx,x-6,y-13,12,10,p.color);
 rect(ctx,x-4,y-3,3,4,'#44515c');rect(ctx,x+1,y-3,3,4,'#44515c');
}
const poses={};let previous=performance.now();
function referenceMode(){return images.office_map?.width===256&&images.office_map?.height===272;}
function referenceDesk(p){return ({mira:[72,93],alex:[120,93],sage:[152,157]})[p.id];}
function applyArt(a){images=a;W=referenceMode()?256:360;H=referenceMode()?272:496;canvas.width=W;canvas.height=H;c.imageSmoothingEnabled=false;for(const key of Object.keys(poses))delete poses[key];zoom=1;panX=panY=0;fit();people();}

// Travel along the two aisle lines and the right-side corridor; avoid cutting diagonally across desks.
function corridor(zone,x,y){if(zone==='desk'){const aisle=y<270?250:343;return [[x,aisle],[338,aisle],[338,343]];}if(zone==='meeting')return [[x,119],[215,119],[215,160],[338,160],[338,343]];return [[x,478],[159,478],[159,437],[159,387],[159,343],[338,343]];}
function target(p){const act=activity(p),[x,y]=act.at;let q=poses[p.id];if(!q)return poses[p.id]={x,y,zone:act.zone,route:[],dir:act.zone==='desk'?1:3};if(q.zone!==act.zone){q.route=[...corridor(q.zone,q.x,q.y),...corridor(act.zone,x,y).reverse(),[x,y]];q.zone=act.zone;}return q;}
function draw(t){const dt=Math.min(50,t-previous);previous=t;c.setTransform(1,0,0,1,0,0);rect(c,0,0,W,H,'#242d36');c.save();c.translate(W/2+panX,H/2+panY);c.scale(zoom,zoom);c.translate(-W/2,-H/2);if(images.office_map)c.drawImage(images.office_map,0,0);else defaultMap();if(!referenceMode())for(const [s,x,y] of [['Founder',94,20],['Meeting room',266,20],['Break room',94,375],['Reception',266,375]])label(c,s,x,y);
 for(const p of staff){const q=target(p);if(q.route.length){const a=q.route[0],dx=a[0]-q.x,dy=a[1]-q.y,d=Math.hypot(dx,dy),step=dt*.026;q.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?3:1);if(d<=step){q.x=a[0];q.y=a[1];q.route.shift();}else{q.x+=dx/d*step;q.y+=dy/d*step;}}else q.dir=q.zone==='desk'?1:3;}
 for(const p of staff.slice().sort((a,b)=>poses[a.id].y-poses[b.id].y)){const q=poses[p.id];if(p.id===selected&&!referenceMode()){c.fillStyle='#e9cc72';c.fillRect(q.x-9,q.y+(q.zone==='desk'&&!q.route.length?7:2),18,2);}sprite(c,p,q.x,q.y,q.route.length>0,q.dir,q.zone==='desk'&&!q.route.length);if(!referenceMode())label(c,p.name,q.x,q.y+(q.zone==='desk'&&!q.route.length?18:12));}
 if(referenceMode()&&founderSprite){if(kit?.founderSit){const f=Math.floor(Date.now()/900)%6;c.drawImage(kit.founderSit,f*16,0,16,32,208,203,16,32);}else{c.drawImage(founderSprite.idle,12*16,0,16,27,208,203,16,27);}}
 c.restore();requestAnimationFrame(draw);}
function fit(){const b=$('game').getBoundingClientRect();const s=Math.min(b.width/W,b.height/H);canvas.style.width=Math.floor(W*s)+'px';canvas.style.height=Math.floor(H*s)+'px';}
function hud(){const t=clock();$('clock').textContent=t.time;$('day').textContent=t.date+' · Office';$('funds').textContent=state.tasks.filter(t=>!t.done).length+' open tasks';for(const p of staff){const b=$('person-'+p.id);if(b){b.classList.toggle('selected',p.id===selected);b.querySelector('small').textContent=state.tasks.filter(t=>t.who===p.id&&!t.done).length+' tasks';}}}

const UI_KEY='little-orbit-ui-kit-v1',UI_ASSETS=['frame','button','selected','home','team','tasks','chat','settings','plus','minus','art','close','done','delete'];
let uiKit=null;
function isPNG(v){return typeof v==='string'&&v.length<100000&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(v);}
async function uiImage(u,w,h){if(!isPNG(u))throw Error('Invalid UI image');const im=new Image();im.src=u;await im.decode();if(im.width!==w||im.height!==h)throw Error('Unexpected UI image size');return im;}
async function decodeUI(raw){
 if(typeof raw!=='string'||raw.length>1000000)throw Error('Choose the prepared UI kit, under 1 MB.');
 const d=JSON.parse(raw);if(d.format!=='little-orbit-ui-v1'||!d.assets||!d.portraits)throw Error('Choose the Little Orbit UI kit JSON.');
 const assets={};await Promise.all(UI_ASSETS.map(async k=>{const [w,h]=k==='frame'?[32,32]:['button','selected'].includes(k)?[24,16]:[16,16];assets[k]=await uiImage(d.assets[k],w,h);}));
 const portraits={};for(const [cat,max] of [['body',9],['eyes',7],['hair',200],['accessory',84]]){const group=d.portraits[cat];if(!group||typeof group!=='object'||Array.isArray(group)||Object.keys(group).length>max)throw Error('Invalid portrait layers');portraits[cat]={};await Promise.all(Object.entries(group).map(async ([k,u])=>{if(!/^\d+$/.test(k)||+k>=max)throw Error('Invalid portrait option');portraits[cat][k]=await uiImage(u,32,32);}));}
 return {assets,portraits};
}
function applyUI(next){uiKit=next;document.documentElement.classList.toggle('lime-ui',!!next);for(const k of UI_ASSETS){if(next)document.documentElement.style.setProperty('--ui-'+k,'url("'+next.assets[k].src+'")');else document.documentElement.style.removeProperty('--ui-'+k);}people();}
async function restoreUI(){try{const raw=localStorage.getItem(UI_KEY);if(raw)applyUI(await decodeUI(raw));}catch(e){console.warn('UI kit restore failed',e);}}
function drawPortrait(cv,p,founder=false){
 const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,cv.width,cv.height);
 const l=founder?{body:6,eyes:0,hair:59,accessory:68,preset:-1}:state.appearances?.[p.id];
 if(uiKit&&l&&l.preset===-1&&uiKit.portraits.body[l.body]&&uiKit.portraits.eyes[l.eyes]&&uiKit.portraits.hair[l.hair]&&(l.accessory<0||uiKit.portraits.accessory[l.accessory])){for(const cat of ['body','eyes','hair','accessory']){const a=uiKit.portraits[cat][l[cat]];if(a)ctx.drawImage(a,0,0,cv.width,cv.height);}return true;}
 if(founder&&founderSprite){ctx.drawImage(founderSprite.idle,18*16,0,16,32,8,0,16,32);return false;}
 sprite(ctx,p,Math.floor(cv.width/2),cv.height-3);return false;
}
function decoratePanel(){if(!['team','chat','work','memory','founder'].includes(active))return;const p=person(selected),founder=active==='founder';const row=document.createElement('div');row.className='dialoguePortrait';const cv=document.createElement('canvas');cv.width=cv.height=32;cv.className='dialogueFace';drawPortrait(cv,p,founder);row.appendChild(cv);const info=document.createElement('div');const name=document.createElement('strong');name.textContent=founder?'Founder':p.name;const detail=document.createElement('small');detail.textContent=founder?'Your executive office':p.role;info.append(name,detail);row.appendChild(info);$('sheet').querySelector('h2').after(row);}
function uiSettings(){return '<h3>Interface · Style 2</h3><div class="row">Artwork <b>'+(uiKit?'LimeZu Modern UI':'Default pixel theme')+'</b></div><p>Import the UI kit separately. Your office, tasks and character appearances are not changed.</p><input type="file" id="uiFile" accept=".json,application/json" aria-label="Import interface kit"><p id="uiStatus"></p><div class="actions"><button id="removeUI" class="secondary">Restore default interface</button></div><p>Interface and portrait artwork by <a href="https://limezu.itch.io/" target="_blank" rel="noopener noreferrer">LimeZu</a> · Modern User Interface.</p>';}
function bindUISettings(){$('uiFile').onchange=async e=>{const f=e.target.files?.[0];if(!f)return;const msg=$('uiStatus');msg.textContent='Importing interface…';try{if(f.size>1000000)throw Error('UI kit is too large');const raw=await f.text(),next=await decodeUI(raw);localStorage.setItem(UI_KEY,raw);applyUI(next);open('settings');toast('Style 2 interface installed');}catch(err){msg.textContent=err.message||'Import failed';}};$('removeUI').onclick=()=>{try{localStorage.removeItem(UI_KEY);}catch(e){toast('Could not remove saved UI kit');return;}applyUI(null);open('settings');toast('Default interface restored');};}
function founderPanel(){active='founder';panel('Founder’s office','<p>Your seat in Little Orbit.</p><div class="notice">Your founder sprite is rendered from the original character generator artwork.</div><div class="actions"><button data-tab="settings">Settings</button></div>');bindTabs();}

function people(){$('people').replaceChildren();for(const p of staff){const b=document.createElement('button');b.className='person';b.id='person-'+p.id;const a=document.createElement('canvas');a.width=a.height=32;a.className='portrait';drawPortrait(a,p);b.appendChild(a);const d=document.createElement('div');d.innerHTML='<strong>'+p.name+'</strong><small></small>';b.appendChild(d);b.onclick=()=>select(p.id);$('people').appendChild(b);}hud();}
function constrain(){panX=clamp(panX,-W*(zoom-1)/2,W*(zoom-1)/2);panY=clamp(panY,-H*(zoom-1)/2,H*(zoom-1)/2);}
function zoomBy(n){zoom=clamp(n,1,3);constrain();}
function hit(x,y){x=(x-W/2-panX)/zoom+W/2;y=(y-H/2-panY)/zoom+H/2;for(const p of staff){const q=poses[p.id];if(q&&Math.abs(x-q.x)<16&&y>q.y-30&&y<q.y+18){select(p.id);return;}}if(referenceMode()){if(founderSprite&&x>=205&&x<=229&&y>=207&&y<=236){founderPanel();return;}const p=staff.find(p=>{const [dx,dy]=referenceDesk(p);return Math.abs(x-dx)<20&&y>=dy-35&&y<=dy+3;});if(p){select(p.id);return;}if(x>176&&y>165&&y<261)open('work');else if(x>60&&x<160&&y>165&&y<261)toast('Office lounge');return;}if(y>165&&y<351){const p=staff.find(p=>Math.abs(p.desk[0]-x)<34&&y>=p.desk[1]-65&&y<=p.desk[1]+20);if(p){select(p.id);return;}}if(y<132){if(x<180)open('work');else toast('Meeting room · collaboration not connected yet');}else if(y>368){if(x>180)open('team');else toast('Break room');}}
const fingers=new Map();let moved=false,start=null,dist=0;function pt(e){const b=canvas.getBoundingClientRect();return [(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height];}
canvas.addEventListener('pointerdown',e=>{e.preventDefault();const p=pt(e);fingers.set(e.pointerId,p);try{canvas.setPointerCapture(e.pointerId);}catch(_){}if(fingers.size===1){start=p;moved=false;}else{moved=true;const a=[...fingers.values()];dist=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);}});
canvas.addEventListener('pointermove',e=>{if(!fingers.has(e.pointerId))return;const p=pt(e),prev=fingers.get(e.pointerId);fingers.set(e.pointerId,p);if(fingers.size>1){const a=[...fingers.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(dist>0)zoomBy(zoom*d/dist);dist=d;moved=true;}else{if(start&&Math.hypot(p[0]-start[0],p[1]-start[1])>4)moved=true;if(moved){panX+=p[0]-prev[0];panY+=p[1]-prev[1];constrain();}}});
function end(e,cancel){if(!fingers.has(e.pointerId))return;if(!cancel&&!moved&&fingers.size===1)hit(...pt(e));fingers.delete(e.pointerId);if(!fingers.size){start=null;dist=0;}}canvas.addEventListener('pointerup',e=>end(e,false));canvas.addEventListener('pointercancel',e=>end(e,true));canvas.addEventListener('wheel',e=>{e.preventDefault();zoomBy(zoom*(e.deltaY<0?1.12:.89));},{passive:false});
$('plus').onclick=()=>zoomBy(zoom+.35);$('minus').onclick=()=>zoomBy(zoom-.35);$('reset').onclick=()=>{zoom=1;panX=0;panY=0;};$('town').onclick=close;$('life').onclick=()=>open('team');$('work').onclick=()=>open('work');$('money').onclick=()=>open('chat');$('journal').onclick=$('art').onclick=()=>open('settings');
people();fit();window.addEventListener('resize',fit);if(window.ResizeObserver)new ResizeObserver(fit).observe($('game'));restore();restoreKit();restoreUI();save();requestAnimationFrame(draw);setInterval(hud,1000);window.addEventListener('pagehide',save);
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(console.warn));
})();