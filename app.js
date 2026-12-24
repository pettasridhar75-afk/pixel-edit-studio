const $=s=>document.querySelector(s),cv=$('#cv'),cx=cv.getContext('2d');
let S,assets={},imgs={},hist=[],hi=0,sel=null,view={z:1,x:0,y:0},crop=null,compare=false,drag=null,space=false,pid=null;
const uid=()=>Math.random().toString(36).slice(2,9),copy=o=>JSON.parse(JSON.stringify(o)),cur=()=>S&&S.layers.find(l=>l.id===sel);
const PRE={None:'',Mono:'grayscale(1)',Warm:'sepia(.35) saturate(1.3)',Cool:'hue-rotate(15deg) saturate(.9)',Fade:'contrast(.82) brightness(1.12)',Punch:'contrast(1.25) saturate(1.35)'};
const SL={b:['Brightness',0,200,100],c:['Contrast',0,200,100],s:['Saturation',0,200,100],bl:['Blur',0,30,0],zm:['Photo zoom',100,400,100],zx:['Zoom focus, left to right',0,100,50],zy:['Zoom focus, top to bottom',0,100,50],o:['Opacity',0,100,100]};
const ITEMS=[['fashion-portrait.jpg','Fashion portrait','Aesthetic','Fade'],['pinterest-279c84.jpg','Pinterest 279c84','Aesthetic','Fade'],['wallpaper-1203354.jpg','Wallpaper 1203354','Aesthetic'],['illustration.png','Illustration','Aesthetic'],
['birthday-friends.jpg','Birthday friends','Celebrations','Warm','Happy birthday'],['wedding-fairytale-forest.jpg','Fairytale forest wedding','Celebrations','None','Just married'],
['landscape-waterfall.jpg','Waterfall landscape','Nature','Punch'],['wallpaper.jpg','Wallpaper 292070','Nature'],['chow-chow.jpg','Chow Chow','Pets','Punch'],['pet-oGXAnym.jpg','Pet oGXAnym','Pets','Punch']].map(([f,name,cat,pre,title])=>({f,name,cat,pre,title}));
const wash=(color,blend,o)=>layer('rect',{name:'Overlay',w:S.w,h:S.h,color,blend,o}),
frm=(name,color,k)=>layer('frame',{name,color,sw:S.w*k,w:S.w-S.w*k,h:S.h-S.w*k}),
vig=n=>layer('vignette',{name:n,w:S.w,h:S.h}),
tone=pre=>{S.layers.forEach(l=>{if(l.type==='image')l.pre=pre});commit(pre)};
const SPECIAL={
Aesthetic:[['Vignette',()=>add(vig('Vignette'))],['Film border',()=>add(frm('Film border','#f5f2ea',.06))],['Dusty tone',()=>add(wash('#c98aa0','soft-light',60))],['Caption',()=>add(textLayer('soft light, slow days'))]],
Celebrations:[['Confetti',()=>{const c=['#ff595e','#ffca3a','#8ac926','#1982c4','#c77dff'];for(let i=0;i<24;i++)S.layers.push(layer(i%2?'ellipse':'rect',{name:'Confetti',x:Math.random()*S.w,y:Math.random()*S.h,w:S.w/60,h:S.w/60*(i%2?1:2.2),r:Math.random()*360,color:c[i%5]}));commit('Confetti')}],['Gold frame',()=>add(frm('Gold frame','#d4a437',.025))],['Greeting',()=>add(textLayer('Celebrate'))],['Warm glow',()=>add(wash('#ffb347','overlay',45))]],
Nature:[['Sunset glow',()=>add(wash('#ff8a3d','soft-light',70))],['Mist',()=>add(wash('#ffffff','screen',25))],['Deep forest',()=>add(wash('#1f5d3a','multiply',40))],['Place name',()=>add(textLayer('Into the woods'))]],
Pets:[['Name tag',()=>{const t=textLayer('Buddy');Object.assign(t,{color:'#21272e',h:S.w*.06,y:S.h*.82});S.layers.push(layer('ellipse',{name:'Tag',color:'#f2b632',w:S.w*.3,h:S.w*.11,y:S.h*.82}),t);sel=t.id;commit('Name tag')}],
['Good dog banner',()=>{const t=textLayer('Good dog');Object.assign(t,{h:S.w*.05,y:S.h*.93});S.layers.push(layer('rect',{name:'Banner',color:'#21272e',w:S.w,h:S.w*.09,y:S.h*.93}),t);sel=t.id;commit('Banner')}],['Spotlight',()=>add(vig('Spotlight'))],['Warm fur',()=>tone('Warm')]]};
SPECIAL.Studio=Object.values(SPECIAL).flat();
let cat='Studio';

function layer(type,o){return Object.assign({id:uid(),type,name:type,x:S.w/2,y:S.h/2,w:S.w/3,h:S.w/3,r:0,fx:1,fy:1,o:100,blend:'source-over',b:100,c:100,s:100,bl:0,zm:100,zx:50,zy:50,sh:0,sw:0,pre:'None',color:'#ffffff',hide:false,lock:false},o)}
function textLayer(t){const h=Math.round(S.w/12);return layer('text',{text:t,h,name:t,y:S.h-h*1.5})}
const loadImg=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=src});
const read=blob=>new Promise(ok=>{const r=new FileReader;r.onload=()=>ok(r.result);r.readAsDataURL(blob)});
async function asset(data){const id=uid();assets[id]=data;imgs[id]=await loadImg(data);return id}

function paint(g,raw){for(const l of S.layers){if(l.hide||(raw&&l.type!=='image'))continue;g.save();g.translate(l.x,l.y);g.rotate(l.r*Math.PI/180);g.scale(l.fx,l.fy);
if(!raw){g.globalAlpha=l.o/100;g.globalCompositeOperation=l.blend;g.filter=`brightness(${l.b}%) contrast(${l.c}%) saturate(${l.s}%) blur(${l.bl}px) ${PRE[l.pre]} ${l.sh?'url(#sharp)':''}`}
g.fillStyle=l.color;const{w,h}=l;
if(l.type==='image'){const z=raw?1:(l.zm||100)/100,q=.5/z,fx=Math.min(1-q,Math.max(q,(l.zx||50)/100)),fy=Math.min(1-q,Math.max(q,(l.zy||50)/100));g.beginPath();g.rect(-w/2,-h/2,w,h);g.clip();g.scale(z,z);g.translate(-(fx-.5)*w,-(fy-.5)*h);g.drawImage(imgs[l.src],-w/2,-h/2,w,h)}
else if(l.type==='rect')g.fillRect(-w/2,-h/2,w,h);
else if(l.type==='frame'){g.strokeStyle=l.color;g.lineWidth=l.sw;g.strokeRect(-w/2,-h/2,w,h)}
else if(l.type==='vignette'){const gr=g.createRadialGradient(0,0,Math.min(w,h)*.25,0,0,Math.hypot(w,h)/2);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.75)');g.fillStyle=gr;g.fillRect(-w/2,-h/2,w,h)}
else if(l.type==='ellipse'){g.beginPath();g.ellipse(0,0,w/2,h/2,0,0,7);g.fill()}
else{g.font=`700 ${h}px Fraunces,serif`;g.textAlign='center';g.textBaseline='middle';l.w=g.measureText(l.text).width;g.fillText(l.text,0,0)}
g.restore()}}
const corners=l=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>local(l,a*l.w/2,b*l.h/2));
function local(l,x,y){const a=l.r*Math.PI/180;return{x:l.x+x*Math.cos(a)-y*Math.sin(a),y:l.y+x*Math.sin(a)+y*Math.cos(a)}}
function inv(l,p){const a=-l.r*Math.PI/180,x=p.x-l.x,y=p.y-l.y;return{x:x*Math.cos(a)-y*Math.sin(a),y:x*Math.sin(a)+y*Math.cos(a)}}
function draw(){if(!S)return;const d=devicePixelRatio,W=cv.clientWidth,H=cv.clientHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);
cx.translate(view.x,view.y);cx.scale(view.z,view.z);
const layerPaint=raw=>{const t=document.createElement('canvas');t.width=S.w;t.height=S.h;paint(t.getContext('2d'),raw);cx.drawImage(t,0,0)};
layerPaint(false);
if(compare){const x=S.w*$('#split').value/100;cx.save();cx.beginPath();cx.rect(0,0,x,S.h);cx.clip();cx.clearRect(0,0,x,S.h);layerPaint(true);cx.restore();cx.fillStyle='#fff';cx.fillRect(x-1/view.z,0,2/view.z,S.h)}
cx.lineWidth=1.5/view.z;cx.strokeStyle='#4a7dff';cx.fillStyle='#fff';
const l=cur();if(crop){cx.setLineDash([8/view.z]);cx.strokeRect(crop.x,crop.y,crop.w,crop.h);cx.setLineDash([])}
else if(l&&!l.hide&&!l.lock&&!compare){const c=corners(l),top=local(l,0,-l.h/2-30/view.z);cx.beginPath();c.forEach(p=>cx.lineTo(p.x,p.y));cx.closePath();cx.stroke();
for(const p of [...c,top]){const r=6/view.z;cx.beginPath();cx.rect(p.x-r,p.y-r,r*2,r*2);cx.fill();cx.stroke()}}}
function fit(){view.z=Math.min((cv.clientWidth-40)/S.w,(cv.clientHeight-100)/S.h);view.x=(cv.clientWidth-S.w*view.z)/2;view.y=(cv.clientHeight-S.h*view.z)/2-20;draw()}
function zoom(f,px=cv.clientWidth/2,py=cv.clientHeight/2){const z=Math.min(16,Math.max(.03,view.z*f));view.x=px-(px-view.x)*z/view.z;view.y=py-(py-view.y)*z/view.z;view.z=z;draw()}

function commit(label){hist.length=hi+1;hist.push({label,s:copy(S)});hi=hist.length-1;ui()}
function go(i){if(i<0||i>=hist.length)return;hi=i;S=copy(hist[i].s);crop=null;ui()}
function btn(t,f,cls){const b=document.createElement('button');b.textContent=t;b.onclick=f;if(cls)b.className=cls;return b}
function ui(){draw();const l=cur();
$('#layers').replaceChildren(...[...S.layers].reverse().map(x=>{const r=document.createElement('div');r.className='layer';
r.append(btn(x.name,()=>{sel=x.id;ui()},'n'+(x.id===sel?' on':'')),btn('Up',()=>move(x,1)),btn('Down',()=>move(x,-1)),btn(x.hide?'Show':'Hide',()=>{x.hide=!x.hide;commit('Visibility')}),btn(x.lock?'Unlock':'Lock',()=>{x.lock=!x.lock;commit('Lock')}));return r}));
$('#hist').replaceChildren(...hist.map((h,i)=>btn(h.label,()=>go(i),i===hi?'on':'')).reverse());
for(const k in SL){const e=$('#s_'+k);e.value=l?l[k]:SL[k][3];e.disabled=!l||l.lock}
for(const b of $('#presets').children)b.className=l&&l.pre===b.textContent?'on':'';
$('#txtl').hidden=!l||l.type!=='text';if(l){$('#text').value=l.text||'';$('#color').value=l.color;$('#blend').value=l.blend}
$('#rw').value=S.w;$('#apply').hidden=$('#cancel').hidden=!crop}
function edit(fn,label){const l=cur();if(l&&!l.lock){fn(l);commit(label)}}
function move(l,d){const i=S.layers.indexOf(l),j=i+d;if(j<0||j>=S.layers.length||l.lock)return;S.layers.splice(i,1);S.layers.splice(j,0,l);commit('Reorder')}
function add(l){S.layers.push(l);sel=l.id;commit('Add '+l.type)}

function show(editor){$('#home').hidden=editor;$('#app').hidden=!editor;if(!editor)listSaved()}
async function start(data,name,pre,title){assets={};imgs={};pid=null;const id=await asset(data),i=imgs[id],k=Math.min(1,2400/Math.max(i.width,i.height));
S={name,cat,w:Math.round(i.width*k),h:Math.round(i.height*k),layers:[]};const l=layer('image',{src:id,name,w:S.w,h:S.h,pre:pre||'None'});S.layers=[l];if(title)S.layers.push(textLayer(title));
sel=l.id;hist=[];hi=-1;show(true);kits();commit('Open');fit()}
function kits(){const c=S.cat||'Studio';$('#kith').textContent=(c==='Studio'?'All':c)+' specials';$('#kit').replaceChildren(...SPECIAL[c].map(([n,f])=>btn(n,f)))}

async function openItem(it){try{const r=await fetch('images/'+it.f);if(!r.ok)throw 0;cat=it.cat;await start(await read(await r.blob()),it.name,it.pre,it.title)}catch{alert('Add images/'+it.f+' (run node server.js to download it)')}}
const card=it=>{const b=btn('',()=>openItem(it),'card'),im=new Image;im.src='images/'+it.f;im.alt=it.name;b.append(im,it.name);return b};
for(let i=0;i<2;i++)ITEMS.forEach(it=>$('#track').append(card(it)));
const META={Aesthetic:'Soft tones, film borders and quiet captions for editorial portraits.',Celebrations:'Confetti, gold frames and greetings for parties and weddings.',Nature:'Colour washes that change the light: sunset glow, mist and deep forest green.',Pets:'Name tags, banners and spotlights made for dogs and their people.'};
for(const c in META){const s=document.createElement('section'),g=document.createElement('div'),h=document.createElement('h2'),p=document.createElement('p');s.id=c.toLowerCase();s.className='wrap';h.textContent=c;
p.textContent=META[c]+' Specials: '+SPECIAL[c].map(x=>x[0]).join(', ')+'.';g.className='grid g-'+c.toLowerCase();ITEMS.filter(i=>i.cat===c).forEach(i=>g.append(card(i)));s.append(h,p,g);$('#sections').append(s)}
for(const k in SL){const[n,min,max]=SL[k],lb=document.createElement('label');lb.innerHTML=`${n}<input type="range" id="s_${k}" min="${min}" max="${max}">`;$('#sliders').append(lb);const e=lb.querySelector('input');
e.oninput=()=>{const l=cur();if(l){l[k]=+e.value;draw()}};e.onchange=()=>commit(n)}
for(const p in PRE)$('#presets').append(btn(p,()=>edit(l=>l.pre=p,p)));
for(const m of ['source-over','multiply','screen','overlay','darken','lighten','soft-light','difference'])$('#blend').add(new Option(m==='source-over'?'normal':m,m));
$('#blend').onchange=e=>edit(l=>l.blend=e.target.value,'Blend');
$('#color').onchange=e=>edit(l=>l.color=e.target.value,'Color');
$('#text').onchange=e=>edit(l=>l.text=l.name=e.target.value,'Text');
$('#lfh').onclick=()=>edit(l=>l.fx*=-1,'Mirror');
$('#del').onclick=()=>edit(l=>{S.layers.splice(S.layers.indexOf(l),1);sel=null},'Delete');
document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>add(b.dataset.add==='text'?textLayer('Your words'):layer(b.dataset.add,{})));
document.querySelectorAll('[data-open]').forEach(e=>e.onchange=async()=>{const f=e.files[0];e.value='';if(f){cat='Studio';start(await read(f),f.name)}});
$('#add').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const id=await asset(await read(f)),i=imgs[id],w=S.w/2;add(layer('image',{src:id,name:f.name,w,h:w*i.height/i.width}))};
$('#rot').onclick=()=>{S.layers.forEach(l=>{[l.x,l.y]=[S.h-l.y,l.x];l.r=(l.r+90)%360});[S.w,S.h]=[S.h,S.w];commit('Rotate');fit()};
const flip=(a,size,f)=>{S.layers.forEach(l=>{l[a]=S[size]-l[a];l[f]*=-1;l.r=-l.r});commit('Flip')};
$('#fh').onclick=()=>flip('x','w','fx');$('#fv').onclick=()=>flip('y','h','fy');
$('#resize').onclick=()=>{const w=Math.min(6000,Math.max(50,+$('#rw').value|0)),k=w/S.w;S.layers.forEach(l=>['x','y','w','h','bl','sw'].forEach(p=>{if(l[p])l[p]*=k}));S.w=w;S.h=Math.round(S.h*k);commit('Resize');fit()};
$('#crop').onclick=()=>{const r=+$('#ratio').value;let w=S.w*.9,h=S.h*.9;if(r){w=Math.min(w,h*r);h=w/r}crop={x:(S.w-w)/2,y:(S.h-h)/2,w,h};ui()};
$('#cancel').onclick=()=>{crop=null;ui()};
$('#apply').onclick=()=>{if(crop.w<10||crop.h<10)return;S.layers.forEach(l=>{l.x-=crop.x;l.y-=crop.y});S.w=Math.round(crop.w);S.h=Math.round(crop.h);crop=null;commit('Crop');fit()};

const pt=e=>({x:(e.offsetX-view.x)/view.z,y:(e.offsetY-view.y)/view.z}),near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)<12/view.z,clamp=(v,m)=>Math.max(0,Math.min(m,v));
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);const p=pt(e),l=cur();
const pan=()=>drag={t:'pan',x:e.clientX-view.x,y:e.clientY-view.y};
if(space||e.button===1)return pan();
if(crop){drag={t:'crop',p:{x:clamp(p.x,S.w),y:clamp(p.y,S.h)}};return}
if(l&&!l.lock&&!l.hide){if(near(p,local(l,0,-l.h/2-30/view.z)))return drag={t:'rot',l};if(corners(l).some(c=>near(p,c)))return drag={t:'size',l,d:Math.hypot(p.x-l.x,p.y-l.y),w:l.w,h:l.h}}
const hit=[...S.layers].reverse().find(x=>{const q=inv(x,p);return !x.hide&&!x.lock&&Math.abs(q.x)<=x.w/2&&Math.abs(q.y)<=x.h/2});
sel=hit?hit.id:null;if(hit)drag={t:'move',l:hit,dx:p.x-hit.x,dy:p.y-hit.y};else pan();ui()};
cv.onpointermove=e=>{if(!drag)return;const p=pt(e),{t,l}=drag;
if(t==='pan'){view.x=e.clientX-drag.x;view.y=e.clientY-drag.y}
else if(t==='crop'){const a=drag.p,r=+$('#ratio').value;let w=Math.abs(clamp(p.x,S.w)-a.x),h=Math.abs(clamp(p.y,S.h)-a.y);const left=p.x<a.x,up=p.y<a.y;
if(r){w=Math.min(w,(up?a.y:S.h-a.y)*r);h=w/r}crop={x:left?a.x-w:a.x,y:up?a.y-h:a.y,w,h}}
else{drag.moved=true;if(t==='move'){l.x=p.x-drag.dx;l.y=p.y-drag.dy}
else if(t==='rot'){l.r=Math.atan2(p.y-l.y,p.x-l.x)*180/Math.PI+90;if(e.shiftKey)l.r=Math.round(l.r/15)*15}
else if(l.type==='rect'||l.type==='ellipse'){const q=inv(l,p);l.w=Math.max(10,Math.abs(q.x)*2);l.h=Math.max(10,Math.abs(q.y)*2)}
else{const k=Math.max(.05,Math.hypot(p.x-l.x,p.y-l.y)/drag.d);l.w=drag.w*k;l.h=drag.h*k}}
draw()};
cv.onpointerup=cv.onpointercancel=()=>{if(drag&&drag.moved)commit({move:'Move',rot:'Turn layer',size:'Scale'}[drag.t]);drag=null};
cv.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.1:.9,e.offsetX,e.offsetY)};
$('#zi').onclick=()=>zoom(1.25);$('#zo').onclick=()=>zoom(.8);$('#fit').onclick=fit;$('#one').onclick=()=>zoom(1/view.z);
$('#cmp').onclick=()=>{compare=!compare;$('#split').hidden=!compare;draw()};$('#split').oninput=draw;
$('#undo').onclick=()=>go(hi-1);$('#redo').onclick=()=>go(hi+1);$('#back').onclick=()=>show(false);
$('#export').onclick=()=>{const k=+$('#size').value,f=$('#fmt').value,c=document.createElement('canvas'),g=c.getContext('2d');c.width=S.w*k;c.height=S.h*k;
const t=document.createElement('canvas');t.width=S.w;t.height=S.h;paint(t.getContext('2d'));if(f==='jpeg'){g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)}g.drawImage(t,0,0,c.width,c.height);
c.toBlob(b=>{if(!b)return alert('Too large to export. Pick a smaller size.');const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='baby.'+(f==='jpeg'?'jpg':f);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)},'image/'+f,$('#q').value/100)};

const db=new Promise((ok,no)=>{const r=indexedDB.open('baby',1);r.onupgradeneeded=()=>r.result.createObjectStore('p',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(mode,fn)=>{const d=await db;return new Promise((ok,no)=>{const t=d.transaction('p',mode),r=fn(t.objectStore('p'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})};
async function save(){const name=prompt('Project name',S.name);if(!name)return;S.name=name;pid=pid||uid();try{await tx('readwrite',s=>s.put({id:pid,S,assets}));alert('Saved')}catch{alert('Could not save. Browser storage may be full.')}}
async function listSaved(){const all=await tx('readonly',s=>s.getAll());$('#saved').replaceChildren(...all.flatMap(p=>[btn('Open '+p.S.name,async()=>{S=copy(p.S);S.layers=S.layers.map(l=>({zm:100,zx:50,zy:50,sh:0,...l}));assets=p.assets;imgs={};pid=p.id;for(const k in assets)imgs[k]=await loadImg(assets[k]);sel=null;hist=[];hi=-1;show(true);kits();commit('Reopen');fit()}),btn('Delete '+p.S.name,async()=>{if(confirm('Delete this project?')){await tx('readwrite',s=>s.delete(p.id));listSaved()}})]));if(!all.length)$('#saved').textContent='Nothing saved yet. Press Save inside the editor.'}
$('#save').onclick=save;
document.querySelectorAll('[data-theme-toggle]').forEach(b=>b.onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;localStorage.theme=t});
document.documentElement.dataset.theme=localStorage.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
onkeydown=e=>{if($('#app').hidden||e.target.matches('input:not([type=range]),select'))return;const k=e.key.toLowerCase(),m=e.ctrlKey||e.metaKey,stop=()=>e.preventDefault();
if(m){if(k==='z'){stop();go(hi+(e.shiftKey?1:-1))}else if(k==='y'){stop();go(hi+1)}else if(k==='s'){stop();save()}else if(k==='e'){stop();$('#export').click()}else if(k==='o'){stop();$('#app [data-open]').click()}return}
if(k===' '){stop();space=true}else if(k==='delete'||k==='backspace')$('#del').click();else if(k==='t'){add(textLayer('Your words'))}
else if(k==='+'||k==='=')zoom(1.25);else if(k==='-')zoom(.8);else if(k==='0')fit();else if(k==='escape'){crop=null;sel=null;ui()}
else if((k==='['||k===']')&&cur())move(cur(),k===']'?1:-1);
else if(k.startsWith('arrow')&&e.target.type!=='range'){stop();const n=e.shiftKey?10:1;edit(l=>{l.x+=k==='arrowleft'?-n:k==='arrowright'?n:0;l.y+=k==='arrowup'?-n:k==='arrowdown'?n:0},'Nudge')}};
onkeyup=e=>{if(e.key===' ')space=false};onresize=draw;listSaved();

const tgt=()=>{const l=cur();return l&&l.type==='image'?l:S.layers.find(x=>x.type==='image')};
const qk=(n,fn)=>$('#quick').append(btn(n,()=>{const l=tgt();if(l){fn(l);commit(n)}}));
qk('Brighter',l=>l.b=Math.min(200,l.b+25));qk('Darker',l=>l.b=Math.max(20,l.b-25));
qk('Clear',l=>{l.bl=0;l.sh=1;l.c=Math.max(l.c,112)});qk('Zoom photo',l=>l.zm=Math.min(400,(l.zm||100)+50));
qk('Reset photo',l=>Object.assign(l,{b:100,c:100,s:100,bl:0,zm:100,zx:50,zy:50,sh:0,pre:'None'}));
