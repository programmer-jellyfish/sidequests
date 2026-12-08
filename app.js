const $=s=>document.querySelector(s),esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TINTS=['#f5d8e2','#e7dcf6','#f3e4bd','#f7d9d0','#dce9d6','#dce7f5','#e6e8c8','#d9e9e8'];
let Q=[],CATS=[],S={deck:[],seen:[],done:{},cats:[],theme:0,ml:false},F={q:'',r:'',n:60},cur=null,ML=null;
const save=()=>localStorage.setItem('sq',JSON.stringify(S));
const idb=()=>new Promise((a,b)=>{const r=indexedDB.open('sidequest',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>a(r.result);r.onerror=()=>b(r.error)});
const tx=async(m,f)=>{const d=await idb();return new Promise((a,b)=>{const q=f(d.transaction('p',m).objectStore('p'));q.onsuccess=()=>a(q.result);q.onerror=()=>b(q.error)})};
const dataUrl=b=>new Promise(a=>{const r=new FileReader();r.onload=()=>a(r.result);r.readAsDataURL(b)});
const toBlob=u=>fetch(u).then(r=>r.blob());
function parse(raw){let c='';return raw.split(/\r?\n/).reduce((o,l)=>{let m=l.match(/^CATEGORY:\s*(.+)$/);if(m){c=m[1].trim().toLowerCase().replace(/(^|[\s&])\w/g,x=>x.toUpperCase());return o}
m=l.match(/^(\d+)\.\s*\[(\w+)\s*\|\s*(\d+)\s*XP\]\s*(.+?)\s*\[Evidence:\s*(.+?)\]\s*$/);if(m)o.push({id:c.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+m[1],cat:c,rarity:m[2],xp:+m[3],text:m[4],ev:m[5]});return o},[])}
const byId=id=>Q.find(x=>x.id===id),xp=()=>Object.keys(S.done).reduce((a,i)=>a+(byId(i)?.xp||0),0);
function deal(n=4){const dn=new Set(Object.keys(S.done));const pool=seen=>Q.filter(x=>(!S.cats.length||S.cats.includes(x.cat))&&!dn.has(x.id)&&!seen.has(x.id));
let seen=new Set(S.seen),p=pool(seen);if(p.length<n){seen=new Set();p=pool(seen)}
p.sort(()=>Math.random()-.5);const pick=[],used=new Set();for(const x of p){if(pick.length>=n)break;if(!used.has(x.cat)||p.length<12){pick.push(x);used.add(x.cat)}}
if(!pick.length)return toast('Every quest in these themes is complete!');S.deck=pick.map(x=>x.id);S.seen=[...seen,...S.deck];save();render()}
function card(x){const d=S.done[x.id];return `<article class="quest-card" style="--card-tint:${TINTS[CATS.indexOf(x.cat)%8]}"><div class="quest-top"><span class="rarity">${x.rarity}</span><span class="xp">${x.xp} XP</span></div><div class="quest-art"><div class="art-shape"><span style="font-family:var(--font-display);font-size:28px">${d?'✓':x.cat[0]}</span></div></div><h3 style="font-size:14px">${esc(x.text)}</h3><p>${x.cat}</p><button class="card-action" onclick="openQuest('${x.id}')">${d?'Completed ✓':'View quest ↗'}</button></article>`}
function render(){const X=xp(),L=Math.floor(X/100)+1,pl=String(L).padStart(2,'0');
$('.profile-level').textContent=`Level ${pl} · ${X} XP`;$('.level-pill').innerHTML=`<span class="level-dot"></span> LEVEL ${pl} · ${X} XP`;
$('#deck').innerHTML=S.deck.map(byId).filter(Boolean).map(card).join('');
$('#stats').innerHTML=`<div class="stat-card"><div class="stat-label">Explorer progress</div><div class="stat-value">Level ${pl}</div><div class="progress"><span style="width:${X%100}%"></span></div><div class="stat-note">${X%100} / 100 XP to next level</div></div><div class="stat-card"><div class="stat-label">Discoveries</div><div class="stat-value">${Object.keys(S.done).length}</div><div class="stat-note">of ${Q.length} quests</div></div><div class="stat-card"><div class="stat-label">Verified</div><div class="stat-value">${Object.values(S.done).filter(d=>d.v==='accepted').length}</div><div class="stat-note">on-device MobileCLIP2</div></div>`;
$('#deckNote').textContent=(S.cats.length?S.cats.length+' theme(s)':'All themes')+' · no repeats until the pool runs dry.';
const chip=(l,a,f)=>`<button class="chip${a?' active':''}" onclick="${f}">${l}</button>`;
$('#cats').innerHTML=chip('All themes',!S.cats.length,'pickCat()')+CATS.map(c=>chip(c,S.cats.includes(c),`pickCat('${c.replace(/'/g,"\\'")}')`)).join('');
const f=Q.filter(x=>(!S.cats.length||S.cats.includes(x.cat))&&(!F.r||x.rarity===F.r)&&x.text.toLowerCase().includes(F.q));
$('#exploreGrid').innerHTML=f.slice(0,F.n).map(card).join('');$('#count').textContent=f.length+' quests';$('#more').style.display=f.length>F.n?'':'none';
$('#colGrid').innerHTML=CATS.map((c,i)=>{const n=Q.filter(x=>x.cat===c&&S.done[x.id]).length;return `<article class="collection-card"><div class="collection-cover" style="--cover:${TINTS[i%8]}"><span class="cover-symbol">${c[0]}</span></div><h3>${c}</h3><div class="progress"><span style="width:${n*10}%"></span></div><small class="stat-note">${n} of 10 discoveries</small></article>`}).join('');
const n=Object.keys(S.done).length,B=[['First Find','Complete 1 quest',n>=1],['Observer','Complete 20 quests',n>=20],['Archivist','Complete 50 quests',n>=50],['Rare Eye','Complete a Rare quest',Object.keys(S.done).some(i=>byId(i)?.rarity==='Rare')],['Collector','Finish a collection',CATS.some(c=>Q.filter(x=>x.cat===c&&S.done[x.id]).length===10)],['Verified','3 on-device verified photos',Object.values(S.done).filter(d=>d.v==='accepted').length>=3]];
$('#badges').innerHTML=B.map(b=>`<div class="achievement${b[2]?'':' locked'}"><div class="badge-art" style="--badge:${TINTS[b[0].length%8]}">${b[0][0]}</div><h3>${b[0]}</h3><p>${b[1]}</p></div>`).join('');
$('#mlState').textContent=S.ml?'On-device verification is ON (MobileCLIP2-S0).':'Off. Photos are saved but not verified.';
renderAlbum()}
async function renderAlbum(){const ids=Object.keys(S.done).sort((a,b)=>S.done[b].ts-S.done[a].ts);let h='';
for(const [i,id] of ids.entries()){const x=byId(id),d=S.done[id];let img='';if(d.photo){try{const b=await tx('readonly',s=>s.get(id));if(b)img=`<img src="${URL.createObjectURL(b)}" alt="" style="width:100%;display:block">`}catch{}}
h+=`<div class="album-tile" style="transform:rotate(${i%3-1}deg)">${img||`<div class="album-photo">${x.cat.toUpperCase()}</div>`}<div class="album-caption"><strong>${esc(x.text)}</strong><small>${x.cat} · ${x.xp} XP · ${d.v||'unverified'}</small></div></div>`}
$('#albumGrid').innerHTML=h||'<p class="page-intro">Complete a quest and it lands here.</p>'}
function pickCat(c){if(!c)S.cats=[];else S.cats=S.cats.includes(c)?S.cats.filter(k=>k!==c):[...S.cats,c];F.n=60;save();render()}
function surprise(){const p=Q.filter(x=>!S.done[x.id]);openQuest(p[Math.floor(Math.random()*p.length)].id)}
function openQuest(id){cur=byId(id);const x=cur;$('#mBody').innerHTML=`<div class="eyebrow">${x.cat} · ${x.rarity} · ${x.xp} XP</div><h2>${esc(x.text)}</h2>`+(S.done[id]?'<p>Already completed ✓</p>':x.ev.startsWith('audio')?'<p>A sound quest. Audio is not analysed, so confirm honestly.</p><button class="btn" onclick="finish(\'self\')">I found it</button>':`<p>Take or choose a photo. ${S.ml?'It is checked on this device with MobileCLIP2; nothing is uploaded.':'Verification is off (see Settings); it will be saved unverified.'}</p><button class="btn" onclick="$(\'#file\').click()">Take / choose photo</button><div id="mStatus" style="margin-top:12px"></div>`);$('#questModal').classList.add('open')}
function closeModal(){$('#questModal').classList.remove('open')}
async function finish(v,f){if(f)await tx('readwrite',s=>s.put(f,cur.id));S.done[cur.id]={ts:Date.now(),photo:!!f,v};save();toast(`+${cur.xp} XP`);closeModal();render()}
async function onFile(f){if(!f||!f.type.startsWith('image/'))return;const st=$('#mStatus');window._f=f;
if(!S.ml){st.innerHTML='<p><b>Verification is off, so no XP can be awarded.</b> Turn on on-device MobileCLIP2 to check this photo.</p><button class="btn" onclick="enableML(this).then(()=>S.ml&&onFile(window._f))">Enable verification</button>';return}
try{st.textContent='Checking on this device…';const r=await verify(f,cur);
if(r.out==='accepted')return finish('accepted',f);
st.innerHTML=`<p><b>${r.out==='rejected'?'That does not look like a match.':'Not sure about this one.'}</b> ${r.why}</p>`+(r.out==='uncertain'?'<button class="btn" onclick="finish(\'self-confirmed\',window._f)">Keep it anyway</button> ':'')+'<button class="btn secondary" onclick="$(\'#file\').click()">Try another photo</button>'}
catch(e){st.textContent='Verification failed: '+e.message+' — nothing was awarded.'}}
/* ---- MobileCLIP2 (S0) via transformers.js, runs fully in the browser ---- */
async function loadML(p){if(ML)return ML;const T=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/+esm');T.env.allowLocalModels=false;
const R='plhery/mobileclip2-onnx',P='onnx/s0',o={dtype:'fp32',device:'wasm',progress_callback:p};
const load=async(C,f,t)=>C.from_pretrained(R,{...o,model_file_name:P+'/'+f,config:{model_type:t}});
const tok=await T.AutoTokenizer.from_pretrained('Xenova/mobileclip_s0');
const proc=await T.AutoProcessor.from_pretrained(R,{config_file_name:P+'/preprocessor_config.json'});
const vis=await load(T.CLIPVisionModelWithProjection,'vision_model','clip_vision_model'),txt=await load(T.CLIPTextModelWithProjection,'text_model','clip_text_model');
return ML={T,tok,proc,vis,txt,tc:{}}}
const phrase=t=>'a photo of '+t.replace(/^(find|photograph|capture|spot)\s+/i,'').replace(/^(a|an)\s+/i,'');
async function embT(list){const miss=list.filter(t=>!ML.tc[t]);if(miss.length){const {text_embeds}=await ML.txt(ML.tok(miss,{padding:'max_length',truncation:true}));text_embeds.normalize(2,-1).tolist().forEach((e,i)=>ML.tc[miss[i]]=e)}return list.map(t=>ML.tc[t])}
const HUES={blue:[190,260],pink:[300,350],yellow:[45,70],red:[-12,12],green:[75,160],orange:[15,42],purple:[260,300]};
async function colourShare(f,w){const bm=await createImageBitmap(f),c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.drawImage(bm,0,0,64,64);const d=g.getImageData(0,0,64,64).data;let n=0;const [a,b]=HUES[w];
for(let i=0;i<d.length;i+=4){const r=d[i]/255,gg=d[i+1]/255,bb=d[i+2]/255,mx=Math.max(r,gg,bb),mn=Math.min(r,gg,bb),dl=mx-mn;if(dl<.12||mx<.2)continue;let h=mx===r?((gg-bb)/dl)%6:mx===gg?(bb-r)/dl+2:(r-gg)/dl+4;h*=60;if(h>180&&a<0)h-=360;if(h>=a&&h<=b)n++}return n/4096}
async function verify(f,q){await loadML();const T=ML.T,img=await T.RawImage.fromBlob(f);const {image_embeds}=await ML.vis(await ML.proc(img));const ie=image_embeds.normalize(2,-1).tolist()[0];
const gen=['a blurry out of focus photo','a photo of a blank wall','a selfie of a person','a screenshot of a phone','a dark photo with nothing visible'];
const oth=Q.filter(x=>x.id!==q.id).sort(()=>Math.random()-.5).slice(0,10).map(x=>phrase(x.text));
const te=await embT([phrase(q.text),...gen,...oth]);const cos=te.map(t=>t.reduce((a,v,i)=>a+v*ie[i],0));
const e=cos.map(c=>Math.exp(100*(c-Math.max(...cos)))),Z=e.reduce((a,b)=>a+b),p=e.map(v=>v/Z);
const ACC={Common:.45,Uncommon:.55,Rare:.65}[q.rarity]||.55,REJ=.20,rank=p.filter(v=>v>p[0]).length;let out=p[0]>=ACC&&cos[0]>=.22&&rank===0?'accepted':(p[0]<REJ||rank>1||cos[0]<.15)?'rejected':'uncertain';
const gmax=Math.max(...p.slice(1,6));if(gmax>p[0])out='rejected';
const w=Object.keys(HUES).find(k=>new RegExp('\\b'+k+'\\b','i').test(q.text));let why=`Match score ${(p[0]*100).toFixed(0)}% (needs ${(ACC*100).toFixed(0)}%, similarity ${cos[0].toFixed(2)}).`;
if(w&&out!=='rejected'){const s=await colourShare(f,w);if(s<.03){out=out==='accepted'?'uncertain':out;why+=` Little ${w} was detected.`}}return{out,why}}
async function enableML(button=$('#mlBtn')){if(S.ml){S.ml=false;save();return render()}
if(button)button.disabled=true;try{await loadML(p=>{if(button&&p.status==='progress')button.textContent='Downloading '+Math.round(p.progress||0)+'%'});S.ml=true;save();toast('MobileCLIP2 ready — works offline now')}catch(e){const message='Model failed to load: '+e.message;toast(message);const st=$('#mStatus');if(st)st.textContent=message}finally{if(button){button.disabled=false;button.textContent=button===$('#mlBtn')?'Enable / disable on-device verification':'Enable verification'}render()}}
async function exportData(){const ph={};for(const id of Object.keys(S.done)){const b=await tx('readonly',s=>s.get(id));if(b)ph[id]=await dataUrl(b)}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({state:S,photos:ph})],{type:'application/json'}));a.download='sidequest-backup.json';a.click();toast('Backup downloaded')}
async function importData(f){if(!f)return;try{const j=JSON.parse(await f.text());if(!j.state)throw 0;for(const [id,u] of Object.entries(j.photos||{}))await tx('readwrite',s=>s.put(await0(u),id));S=Object.assign(S,j.state);save();applyTheme(S.theme);render();toast('Backup restored')}catch{toast('Not a valid SIDEQUEST backup')}}
function await0(u){const [h,b]=u.split(','),bin=atob(b),a=new Uint8Array(bin.length);for(let i=0;i<a.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:h.match(/:(.*?);/)[1]})}
async function clearAll(){if(!confirm('Delete all progress, settings and photos from this device?'))return;await tx('readwrite',s=>s.clear());localStorage.removeItem('sq');S={deck:[],seen:[],done:{},cats:[],theme:0,ml:false};applyTheme(0);deal()}
const _at=applyTheme;applyTheme=function(i){_at(i);S.theme=i;save()};
(async()=>{try{Object.assign(S,JSON.parse(localStorage.getItem('sq')||'{}'))}catch{}
Q=parse(await (await fetch('quests.txt')).text());CATS=[...new Set(Q.map(x=>x.cat))];
$('#q').oninput=e=>{F.q=e.target.value.toLowerCase();F.n=60;render()};$('#r').onchange=e=>{F.r=e.target.value;render()};$('#more').onclick=()=>{F.n+=60;render()};
$('#file').onchange=e=>{onFile(e.target.files[0]);e.target.value=''};$('#imp').onchange=e=>{importData(e.target.files[0]);e.target.value=''};
if(S.theme){_at(S.theme)}S.deck.length?render():deal();
if(S.ml)loadML().catch(()=>{});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})})();
