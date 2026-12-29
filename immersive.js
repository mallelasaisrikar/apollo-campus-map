/* Immersive controls build on the original Canvas campus renderer. */
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile=()=>window.innerWidth<=760;
function closeDirectory(){ $('side').classList.remove('open');if(!isMobile())document.body.classList.add('directory-closed');draw(); }
function openDirectory(){document.body.classList.remove('directory-closed');if(isMobile())$('side').classList.add('open');draw();$('search').focus();}
$('sideClose').onclick=closeDirectory;
$('mobiletoggle').onclick=()=>{if(isMobile()&&$('side').classList.contains('open'))closeDirectory();else openDirectory()};
$('compass').onclick=()=>{if(mode==='walk')walkYaw=0;else yaw=0;draw()};
let cameraAnimation=0;
function focusCampus(p, magnify=1.5){
  p=physical(p);if(p.offsite)return;
  if(mode==='walk')setMode('orbit');
  cancelAnimationFrame(cameraAnimation);
  const initial={zoom,panX,panY};
  const z=magnify, oldZoom=zoom, oldX=panX, oldY=panY;
  zoom=z;panX=0;panY=0;
  const pt=project(p.x,p.h*.45,p.z);
  const defaultX=W/2+(W>760&&!document.body.classList.contains('directory-closed')?145:0);
  const target={zoom:z,panX:defaultX-pt[0],panY:H*.57-pt[1]};
  zoom=oldZoom;panX=oldX;panY=oldY;
  const start=performance.now(), duration=reducedMotion?0:550;
  function frame(now){
    let t=duration?Math.min(1,(now-start)/duration):1, v=t*t*(3-2*t);
    zoom=initial.zoom+(target.zoom-initial.zoom)*v;panX=initial.panX+(target.panX-initial.panX)*v;panY=initial.panY+(target.panY-initial.panY)*v;draw();
    if(t<1)cameraAnimation=requestAnimationFrame(frame);
  }cameraAnimation=requestAnimationFrame(frame);
}
const baseSelect=selectPlace;
selectPlace=function(p){baseSelect(p);if(!p.offsite&&mode!=='walk')focusCampus(p,1.23)};
$('gateFocus').onclick=()=>{setMode('orbit');selectPlace(byId('gate'))};
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else notify('Fullscreen is not supported on this browser.')}catch(e){notify('Fullscreen is unavailable.')}};
document.addEventListener('fullscreenchange',()=>{$('fullscreen').classList.toggle('active',!!document.fullscreenElement);resize()});
const tourPlaces=['gate','college','library','admin','boys','girls','mess','nurses','residents','faculty','staff','parking','hospital'];let tourIndex=0;
function visitTour(i){tourIndex=(i+tourPlaces.length)%tourPlaces.length;const p=byId(tourPlaces[tourIndex]);$('tourStop').textContent=(tourIndex+1)+' / '+tourPlaces.length+' · '+p.name;selectPlace(p)}
$('tour').onclick=()=>{$('tourbar').hidden=false;$('tour').classList.add('active');visitTour(0)};
$('tourPrev').onclick=()=>visitTour(tourIndex-1);$('tourNext').onclick=()=>visitTour(tourIndex+1);
$('tourEnd').onclick=()=>{$('tourbar').hidden=true;$('tour').classList.remove('active');$('info').hidden=true;selected=null;renderList();setMode('orbit')};
for(const id of ['orbit','top','walk','reset'])$(id).addEventListener('click',()=>cancelAnimationFrame(cameraAnimation));
canvas.addEventListener('pointerdown',()=>cancelAnimationFrame(cameraAnimation));canvas.addEventListener('wheel',()=>cancelAnimationFrame(cameraAnimation));
$('labels').addEventListener('click',()=>{$('labels').classList.toggle('active',showLabels);$('labels').setAttribute('aria-pressed',String(showLabels))});
$('labels').classList.add('active');$('labels').setAttribute('aria-pressed','true');
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement)e.target.classList.add('failed')},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('photodialog').open){if(!$('tourbar').hidden)$('tourEnd').click();else if(!$('info').hidden)$('info').querySelector('.close').click();else if(!$('route').hidden)$('routeclose').click();else closeDirectory()}});
window.addEventListener('resize',()=>{if(isMobile())document.body.classList.remove('directory-closed')});
resize();
$('go').addEventListener('click',()=>cancelAnimationFrame(cameraAnimation));
/* Remember user display preference only. */
try{if(localStorage.getItem('apollo-theme')==='dark'){document.body.classList.add('dark');$('theme').innerHTML='<span>☀</span> Theme';draw()}}catch(e){}
$('theme').addEventListener('click',()=>{try{localStorage.setItem('apollo-theme',document.body.classList.contains('dark')?'dark':'light')}catch(e){}});
