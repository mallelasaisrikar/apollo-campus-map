const $=id=>document.getElementById(id), canvas=$('map'),ctx=canvas.getContext('2d');
const colors={Academic:'#398f9a',Residence:'#bf9058',Facilities:'#5d9b70',Access:'#9983aa'};
const places=[
{id:'college',name:'Medical College',cat:'Academic',icon:'▦',x:-57,z:-34,w:58,d:28,h:19,desc:'G+3 academic building of Apollo Institute of Medical Sciences & Research, reconstructed with cream facade, blue reflective glass and a covered entrance.',floors:['Ground · Biochemistry, Physiology, Community Medicine','First · Anatomy, Microbiology, Pathology; lecture halls','Second · Forensic Medicine, Pharmacology; lecture halls'],keywords:'classroom lecture halls anatomy microbiology pathology forensic medicine pharmacology biochemistry physiology community medicine'},
{id:'admin',name:'Administration',cat:'Academic',icon:'▣',x:32,z:-39,w:32,d:22,h:11,desc:'The college administration is housed in a separate block.',keywords:'office dean admission administration'},
{id:'library',name:'Central Library',cat:'Academic',icon:'▤',parent:'college',desc:'On the second floor of the institution, with reading rooms, journals and computer facilities.',floors:['Second floor · Central Library'],keywords:'books study reading library'},
{id:'boys',name:'Boys’ Hostel',cat:'Residence',icon:'⌂',x:-73,z:42,w:27,d:29,h:16,desc:'On-campus student accommodation.',keywords:'boys men hostel accommodation'},
{id:'girls',name:'Girls’ Hostel',cat:'Residence',icon:'⌂',x:-32,z:50,w:28,d:29,h:16,desc:'On-campus student accommodation, near the student mess according to college information.',keywords:'girls women hostel accommodation'},
{id:'mess',name:'Student Mess',cat:'Facilities',icon:'♨',x:4,z:53,w:24,d:18,h:7,desc:'Student dining facility adjacent to the girls’ hostel.',keywords:'food lunch dining cafeteria canteen mess'},
{id:'residents',name:'Residents’ Hostel',cat:'Residence',icon:'⌂',x:65,z:46,w:26,d:24,h:14,desc:'Accommodation for residents.',keywords:'resident doctor hostel'},
{id:'nurses',name:'Nurses’ Hostel',cat:'Residence',icon:'⌂',x:67,z:-3,w:25,d:21,h:12,desc:'Accommodation for nursing staff.',keywords:'nurse hostel nursing'},
{id:'faculty',name:'Faculty Quarters',cat:'Residence',icon:'⌂',x:-47,z:-87,w:32,d:16,h:8,desc:'Teaching staff housing is listed by AIMSR. Building shape and location in the model are illustrative.',keywords:'faculty teachers teaching staff quarters housing'},
{id:'staff',name:'Staff Quarters',cat:'Residence',icon:'⌂',x:52,z:-87,w:32,d:16,h:8,desc:'Non-teaching staff housing is listed by AIMSR. Building shape and location in the model are illustrative.',keywords:'non teaching staff employee quarters housing'},
{id:'gate',name:'Campus entrance',cat:'Access',icon:'⛩',x:0,z:91,w:19,d:6,h:5,desc:'Illustrative entrance point for exploring the model.',keywords:'gate entrance exit'},
{id:'parking',name:'Parking area',cat:'Access',icon:'P',x:45,z:79,w:31,d:15,h:0,desc:'Illustrative parking area; its real location has not been verified.',keywords:'car parking vehicle'},
 ];
const byId=id=>places.find(p=>p.id===id), physical=p=>p.parent?byId(p.parent):p, onMap=places.filter(p=>!p.parent&&!p.offsite);
let selected=null,mode='orbit',yaw=-.63,pitch=.65,zoom=1,panX=0,panY=0,walkX=0,walkZ=97,walkYaw=0,showLabels=false,lighting='day',W=0,H=0,dpr=1,faces=[],hit=[],drag=null;
const terrain='#b1c9a5',ground='#acc4a3';
function resize(){const rect=canvas.getBoundingClientRect();W=rect.width;H=rect.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);draw()}window.addEventListener('resize',resize);
function project(x,y,z){if(mode==='walk'){const dx=x-walkX,dz=z-walkZ,c=Math.cos(walkYaw),s=Math.sin(walkYaw),xx=dx*c-dz*s,depth=-(dx*s+dz*c);if(depth<.99)return null;const f=Math.min(W,H)*.95;return [W/2+xx*f/depth,H*.48+(3.4-y)*f/depth,-depth]}const c=Math.cos(yaw),s=Math.sin(yaw),xx=x*c-z*s,zz=x*s+z*c,scale=Math.min(W/293,H/239)*zoom;const vy=zz*Math.sin(pitch)-y*Math.cos(pitch);return[W/2+xx*scale+panX,H*.53+vy*scale+panY,zz*Math.cos(pitch)+y*Math.sin(pitch)]}
function poly(v,color,stroke,owner,bias=0){if(mode==='walk'){const depth=a=>-((a[0]-walkX)*Math.sin(walkYaw)+(a[2]-walkZ)*Math.cos(walkYaw));let clip=[];for(let i=0;i<v.length;i++){let a=v[i],b=v[(i+1)%v.length],da=depth(a),db=depth(b);if(da>=1)clip.push(a);if((da>=1)!==(db>=1)){let t=(1-da)/(db-da);clip.push(a.map((n,k)=>n+(b[k]-n)*t))}}v=clip;if(v.length<3)return;}const p=v.map(a=>project(...a));if(p.some(a=>!a))return;faces.push({p,color,stroke,owner,depth:p.reduce((s,a)=>s+a[2],0)/p.length+bias})}
function fill(p,color,stroke){ctx.beginPath();p.forEach((a,i)=>i?ctx.lineTo(a[0],a[1]):ctx.moveTo(a[0],a[1]));ctx.closePath();ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.7;ctx.stroke()}}
function rect(x,z,w,d,color,y=0){poly([[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]],color)}
function box(x,z,w,d,h,wall='#e9e4d8',roof='#bfcac4',owner=null,y=0){let a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,t=y+h;poly([[a,y,c],[b,y,c],[b,t,c],[a,t,c]],wall,null,owner);poly([[a,y,e],[b,y,e],[b,t,e],[a,t,e]],wall,null,owner);poly([[a,y,c],[a,y,e],[a,t,e],[a,t,c]],shade(wall,-18),null,owner);poly([[b,y,c],[b,y,e],[b,t,e],[b,t,c]],shade(wall,-12),null,owner);poly([[a,t,c],[b,t,c],[b,t,e],[a,t,e]],roof,'#a0b2aa55',owner)}
function shade(c,n){if(c[0]!=='#'||c.length!==7)return c;return '#'+[1,3,5].map(i=>Math.max(0,Math.min(255,parseInt(c.slice(i,i+2),16)+n)).toString(16).padStart(2,'0')).join('')}
function building(p){const {x,z,w,d,h}=p;if(p.id==='gate'){rect(x,z,w+4,d+4,'#c9c5ac',.12);for(let offset of [-8,8]){box(x+offset,z,3,5,5,'#d8d6bb','#e2e5d4',p.id);box(x+offset,z,4,6,.5,'#087e77','#087e77',p.id,5)}box(x,z,21,3,1.2,'#087e77','#0d8b81',p.id,5.2);return}if(!h){poly([[x-w/2,.06,z-d/2],[x+w/2,.06,z-d/2],[x+w/2,.06,z+d/2],[x-w/2,.06,z+d/2]],'#858f91',null,p.id);for(let i=-w/2+3;i<w/2;i+=5)rect(x+i,z,0.4,d-2,'#d8dfdb',.1);return}const isSelected=selected&&physical(selected).id===p.id,c=colors[p.cat],wall={boys:'#eadeca',girls:'#ead4c0',residents:'#e6d4bd',nurses:'#e9e2d0',mess:'#dce7d1',faculty:'#ede0cb',staff:'#e2d4bd'}[p.id]||'#ddd9cb';rect(x+2,z+3,w+5,d+4,'#83977a',.08);rect(x,z,w+7,d+7,'#d5d5be',.12);box(x,z,w,d,h,isSelected?'#f9f2db':wall,isSelected?'#f4d990':p.id==='college'||p.id==='admin'?'#dad8ce':shade(c,40),p.id);box(x,z,w+1,d+1,.9,'#eae9dd',p.id==='college'||p.id==='admin'?'#e8e3d5':shade(c,24),p.id,h);const floors=p.id==='college'?4:Math.max(1,Math.round(h/4));for(let row=0;row<floors;row++){let y=1.3+row*(h-.7)/floors;for(let u=-w/2+3;u<w/2-1;u+=5){for(let sign of [-1,1]){if((mode==='walk'?sign*(walkZ-z):sign*Math.cos(yaw))<=0)continue;if(p.id==='college'&&sign===1&&u<-w*.15)continue;let zz=z+sign*(d/2+.06);poly([[x+u,y,zz],[x+u+2.5,y,zz],[x+u+2.5,y+1.8,zz],[x+u,y+1.8,zz]],'#577c83',null,p.id,mode==='walk'?4:w*.5)}}for(let u=-d/2+3;u<d/2-1;u+=5)for(let sign of [-1,1]){if((mode==='walk'?sign*(walkX-x):sign*Math.sin(yaw))<=0)continue;let xx=x+sign*(w/2+.06);poly([[xx,y,z+u],[xx,y,z+u+2.5],[xx,y+1.8,z+u+2.5],[xx,y+1.8,z+u]],'#63878c',null,p.id,mode==='walk'?4:d*.5)}}if(p.id==='college'){
const gl=x-w/2+3,gr=x-w*.15,front=z+d/2+.2;
poly([[gl,1,front],[gr,1,front],[gr,h-.5,front],[gl,h-.5,front]],'#427d9c',null,p.id);
for(let a=gl;a<gr;a+=3.8)poly([[a,1,front+.06],[a+.20,1,front+.06],[a+.20,h-.5,front+.06],[a,h-.5,front+.06]],'#c8dfdf',null,p.id);
for(let a=4;a<h;a+=4.5)poly([[gl,a,front+.08],[gr,a,front+.08],[gr,a+.18,front+.08],[gl,a+.18,front+.08]],'#a9c9d3',null,p.id);
box(x+8,z+d/2+4,19,7,.8,'#e5e4db','#f4f1e6',p.id,4);
for(let a of [-8,-2,4,10])box(x+8+a,z+d/2+6,.8,.8,4,'#fcfbf0','#fcfbf0',p.id);
for(let a of [-19,-13,-7,14,20])box(x+a,z+d/2+7,4,1.6,.7,'#7d9a57','#8eae6b');
}else if(p.id==='admin'){box(x,z+d/2+4,17,7,.8,'#eeede6','#f9f7ef',p.id,3.7);for(let a of [-7,0,7])box(x+a,z+d/2+6,.8,.8,3.7,'#fcfbf0','#fcfbf0',p.id);}
box(x,z+1,Math.min(w/3,9),Math.min(d/3,7),1.9,'#b7bfb7','#e4e5d8',p.id,h+.9);if(p.id!=='college'&&p.id!=='admin'){box(x,z+d/2+1,Math.min(10,w),3,3.5,c,shade(c,28),p.id);if(p.cat==='Residence'||p.id==='mess'){box(x,z+d/2+3,Math.min(w-2,15),5,.6,'#efede1','#f6f2e8',p.id,3.4);for(let a of [-5,5])box(x+a,z+d/2+4,.65,.65,3.4,'#f8f4e9','#f8f4e9',p.id)}}}
let seed=42;function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}const trees=[];for(let i=0;i<150;i++){let x=(rand()-.5)*205,z=(rand()-.5)*191;if(Math.abs(x)<10||Math.abs(z-10)<10||Math.abs(z+69)<7||Math.abs(x-48)<6||onMap.some(p=>Math.abs(x-p.x)<p.w/2+6&&Math.abs(z-p.z)<p.d/2+6))continue;trees.push([x,z,2.5+rand()*2.3,rand()])}
function tree(x,z,h,t){box(x,z,.8,.8,h*.45,'#736a4d','#786c4e');const y=h*.35,r=h*.65,top=[x,y+h,z];for(let i=0;i<8;i++){let a=i*Math.PI/4,b=(i+1)*Math.PI/4;poly([[x+Math.cos(a)*r,y,z+Math.sin(a)*r],[x+Math.cos(b)*r,y,z+Math.sin(b)*r],top],shade(t>.5?'#638f55':'#78a064',i%3*8-8))}}
const roads=[[-0,9,12,178],[0,10,194,11],[0,-69,190,9],[-48,49,9,79],[46,48,8,81]];
function draw(){if(!W||!H)return;const dark=lighting==='night'; const warm=lighting==='golden';ctx.clearRect(0,0,W,H);let g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,dark?'#102a30':warm?'#f5dabc':mode==='walk'?'#bcdeeb':'#dbe8e3');g.addColorStop(1,dark?'#354c45':warm?'#b7a67e':'#acbfa8');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);faces=[];hit=[];if(mode==='walk'){ctx.fillStyle=dark?'#536b50':'#adc49a';ctx.fillRect(0,H*.48,W,H*.52)}
box(0,0,218,206,2.8,dark?'#385448':'#738c70',dark?'#637c60':'#96ae8c',null,-2.8);rect(0,0,214,202,dark?'#788c73':warm?'#b2b78d':terrain);if(mode!=='walk'){rect(0,0,199,185,dark?'#8ca182':warm?'#c3c6a0':'#bfd2b0',.01);for(let x=-90;x<=90;x+=15)rect(x,0,.24,185,'#ffffff17',.02);for(let z=-90;z<=90;z+=15)rect(0,z,200,.24,'#ffffff17',.02)}
for(const [x,z,w,d] of roads){rect(x,z,w+2,d+2,'#e3ddc7',.07);rect(x,z,w,d,'#8a9696',.09);if(w>d){for(let a=x-w/2+5;a<x+w/2;a+=10)rect(a,z,4,.35,'#dce3dd',.1)}else{for(let a=z-d/2+5;a<z+d/2;a+=10)rect(x,a,.35,4,'#dce3dd',.1)}}
for(let f of faces)fill(f.p,f.color,f.stroke);faces=[];for(let p of onMap){building(p);if(p.h>0&&p.id!=='gate'){const y=.14;rect(p.x+p.w*.27,p.z+p.d/2+5,6,1.4,'#c1bca2',y);}}for(let t of trees)tree(...t);

faces.sort((a,b)=>a.depth-b.depth);for(let f of faces){fill(f.p,f.color,f.stroke);if(f.owner)hit.push(f)}
if(mode!=='walk'){
  let items=onMap.filter(p=>showLabels||selected&&physical(selected).id===p.id);
  for(const p of items){
    const pt=project(p.x,p.h+3,p.z); if(!pt)continue;
    const active=selected&&physical(selected).id===p.id;
    const name=active&&selected.parent?selected.name+' · 2F':p.name;
    ctx.font=(active?'700 ':'600 ')+(W<650?'10px':'12px')+' system-ui';
    const width=ctx.measureText(name).width+20, x=pt[0]-width/2,y=pt[1]-29;
    ctx.fillStyle=active?'#096e69':'#142f35e8';ctx.strokeStyle=active?'#96e4cd':'#b5d9d1';
    ctx.beginPath();ctx.roundRect(x,y,width,23,5);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(pt[0]-4,y+23);ctx.lineTo(pt[0]+4,y+23);ctx.lineTo(pt[0],y+30);ctx.fill();
    ctx.fillStyle='#f5fffc';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,pt[0],y+12);
    hit.push({owner:active?selected.id:p.id,p:[[x,y],[x+width,y],[x+width,y+23],[x,y+23]]});
  }
}
$('needle').style.transform='rotate('+(-((mode==='walk'?walkYaw:yaw)*180/Math.PI))+'deg)';
}

function pointIn(p,vs){let inside=false;for(let i=0,j=vs.length-1;i<vs.length;j=i++){let a=vs[i],b=vs[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside}return inside}
function move(a){if(mode!=='walk')return;let s=a==='forward'?4:a==='back'?-4:0;if(a==='left')walkYaw+=.16;if(a==='right')walkYaw-=.16;let nx=Math.max(-105,Math.min(105,walkX-Math.sin(walkYaw)*s)),nz=Math.max(-99,Math.min(99,walkZ-Math.cos(walkYaw)*s));if(!onMap.some(p=>p.h>0&&p.id!=='gate'&&Math.abs(nx-p.x)<p.w/2+1&&Math.abs(nz-p.z)<p.d/2+1)){walkX=nx;walkZ=nz;}draw()}
let labelTimer, cameraAnimation=0, keepNames=false;
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function cancelCamera(){cancelAnimationFrame(cameraAnimation)}
function setMode(m){
 cancelCamera();mode=m;for(const id of ['orbit','top','walk']){$(id).classList.toggle('active',id===m);$(id).setAttribute('aria-pressed',String(id===m))}
 $('walkhelp').hidden=m!=='walk';yaw=m==='top'?0:-.63;pitch=m==='top'?1.56:.65;zoom=1;panX=panY=0;
 $('hint').textContent=m==='walk'?'WASD or arrows to walk · Drag to turn':m==='top'?'Drag to pan · Scroll to zoom':'Drag to orbit · Scroll to zoom · Shift + drag to pan';draw()
}
function selectPlace(p,focus=true){
 if(!p)return;selected=p;$('selectionName').textContent=p.name;$('selectionMeta').textContent=p.cat+(p.parent?' · Second floor':'');$('selection').hidden=false;hideResults();
 if(focus){if(mode==='walk')setMode('orbit');cancelCamera();let dest=physical(p),initial=[zoom,panX,panY];zoom=1.55;panX=panY=0;const pt=project(dest.x,dest.h*.45,dest.z),target=[zoom,W/2-pt[0],H*.52-pt[1]];[zoom,panX,panY]=initial;
  const start=performance.now(),duration=reducedMotion?0:420;
  const frame=now=>{let t=duration?Math.min(1,(now-start)/duration):1,v=t*t*(3-2*t);[zoom,panX,panY]=initial.map((n,i)=>n+(target[i]-n)*v);draw();if(t<1)cameraAnimation=requestAnimationFrame(frame)};cameraAnimation=requestAnimationFrame(frame)
 }else draw()
}
function clearSelection(){selected=null;$('selection').hidden=true;$('search').value='';draw()}
function hideResults(){$('results').hidden=true;$('search').setAttribute('aria-expanded','false')}
function renderResults(){
 const q=$('search').value.trim().toLowerCase();let list=places.filter(p=>[p.name,p.keywords,p.desc].join(' ').toLowerCase().includes(q));const container=$('results');container.replaceChildren();
 for(const p of list){const b=document.createElement('button'),name=document.createElement('span'),cat=document.createElement('small');name.textContent=p.name;cat.textContent=p.cat;b.append(name,cat);b.onclick=()=>{ $('search').value=p.name;selectPlace(p)};container.append(b)}
 if(!list.length){const d=document.createElement('div');d.className='empty';d.textContent='No matching campus buildings';container.append(d)}
 container.hidden=false;$('search').setAttribute('aria-expanded','true');return list
}
$('search').onfocus=renderResults;$('search').oninput=renderResults;$('search').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();const p=renderResults()[0];if(p){$('search').value=p.name;selectPlace(p);$('search').blur()}}if(e.key==='Escape')hideResults()};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.searchbox'))hideResults();if(!e.target.closest('.mapsettings')){$('settingsPanel').hidden=true;$('settings').setAttribute('aria-expanded','false')}});
function displayNames(v){showLabels=v;$('names').classList.toggle('active',v);$('names').setAttribute('aria-pressed',String(v));draw()}
$('names').onclick=()=>{clearTimeout(labelTimer);if(showLabels){keepNames=false;$('keepNames').checked=false;displayNames(false)}else{displayNames(true);labelTimer=setTimeout(()=>displayNames(keepNames),15000)}};
$('keepNames').onchange=()=>{keepNames=$('keepNames').checked;clearTimeout(labelTimer);displayNames(keepNames)};
function setLighting(v){lighting=v;$('lightSelect').value=v;$('lightingText').textContent={day:'Day',golden:'Golden',night:'Night'}[v];canvas.style.filter=v==='golden'?'sepia(.16) saturate(1.14)':v==='night'?'brightness(.82)':'none';draw()}
$('lighting').onclick=()=>setLighting({day:'golden',golden:'night',night:'day'}[lighting]);$('lightSelect').onchange=()=>setLighting($('lightSelect').value);
$('settings').onclick=()=>{const p=$('settingsPanel');p.hidden=!p.hidden;$('settings').setAttribute('aria-expanded',String(!p.hidden))};
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else $('hint').textContent='Fullscreen is not supported by this browser.'}catch(e){$('hint').textContent='Fullscreen is unavailable.'}};
document.addEventListener('fullscreenchange',()=>{resize();$('fullscreen').setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Enter full screen')});
$('gate').onclick=()=>{walkX=0;walkZ=97;walkYaw=0;if(mode==='walk'){draw()}else selectPlace(byId('gate'))};
$('reset').onclick=()=>{clearSelection();walkX=0;walkZ=97;walkYaw=0;setMode('orbit')};$('clearSelection').onclick=clearSelection;
$('compass').onclick=()=>{cancelCamera();if(mode==='walk')walkYaw=0;else yaw=0;draw()};
for(const id of ['orbit','top','walk'])$(id).onclick=()=>setMode(id);
let pointers=new Map(),pinch=0;
canvas.addEventListener('pointerdown',e=>{cancelCamera();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===2){const a=[...pointers.values()];pinch=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);drag=null;return}drag={x:e.clientX,y:e.clientY,dx:0,dy:0,pan:e.shiftKey||e.button===2||mode==='top'}});
canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===2){const a=[...pointers.values()],n=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(mode!=='walk'&&pinch>0)zoom=Math.max(.45,Math.min(4,zoom*n/pinch));pinch=n;draw();return}if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.dx+=Math.abs(dx);drag.dy+=Math.abs(dy);if(mode==='walk')walkYaw-=dx*.007;else if(drag.pan){panX+=dx;panY+=dy}else{yaw+=dx*.009;pitch=Math.max(.25,Math.min(1.56,pitch+dy*.006))}draw()});
function endPointer(e,clicked){pointers.delete(e.pointerId);if(clicked&&drag&&drag.dx+drag.dy<7){const r=canvas.getBoundingClientRect(),p=[e.clientX-r.left,e.clientY-r.top],found=[...hit].reverse().find(f=>pointIn(p,f.p));if(found)selectPlace(byId(found.owner),mode!=='walk');else clearSelection()}drag=null;pinch=0}
canvas.addEventListener('pointerup',e=>endPointer(e,true));canvas.addEventListener('pointercancel',e=>endPointer(e,false));canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('wheel',e=>{e.preventDefault();cancelCamera();if(mode==='walk')move(e.deltaY<0?'forward':'back');else{zoom=Math.max(.45,Math.min(4,zoom*Math.exp(-e.deltaY*.001)));draw()}},{passive:false});
for(const b of document.querySelectorAll('[data-move]'))b.onclick=()=>move(b.dataset.move);
document.addEventListener('keydown',e=>{if(['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName))return;const key=e.key.toLowerCase();if(key==='escape'){hideResults();clearSelection();$('settingsPanel').hidden=true;return}if(key==='f'){$('fullscreen').click();return}if(mode==='walk'){const a={w:'forward',a:'left',s:'back',d:'right',arrowup:'forward',arrowdown:'back',arrowleft:'left',arrowright:'right'}[key];if(a){e.preventDefault();move(a)}}});
resize();
