/* Shared interactions; normal links keep their native navigation. */
(()=>{
'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const fine=matchMedia('(hover: hover) and (pointer: fine)');
const root=document.documentElement;
const english=root.lang==='en';
root.style.setProperty('--ambient-phase',(-((Date.now()/1000)%56)).toFixed(2)+'s');
let point={x:innerWidth*.5,y:innerHeight*.35},frame=0;
function paint(){frame=0;root.style.setProperty('--glow-x',point.x+'px');root.style.setProperty('--glow-y',point.y+'px');root.style.setProperty('--ambient-intensity',String(1+Math.min(.18,scrollY/10000)))}
function schedule(){if(!frame&&!reduced.matches)frame=requestAnimationFrame(paint)}
document.addEventListener('pointermove',e=>{if(fine.matches){point={x:e.clientX,y:e.clientY};schedule()}},{passive:true});
addEventListener('scroll',schedule,{passive:true});
const pulse=document.createElement('div');pulse.className='ambient-pulse';pulse.setAttribute('aria-hidden','true');document.body.append(pulse);
let pulseAnimation;
document.addEventListener('pointerdown',e=>{if(reduced.matches||!e.target.closest('a,button,img,summary'))return;point={x:e.clientX,y:e.clientY};schedule();pulse.style.left=(e.clientX-190)+'px';pulse.style.top=(e.clientY-190)+'px';pulseAnimation?.cancel();pulseAnimation=pulse.animate([{opacity:0,transform:'scale(.25)'},{opacity:1,offset:.2},{opacity:0,transform:'scale(1.8)'}],{duration:750,easing:'ease-out'})},{passive:true});
const photos=Array.from(document.querySelectorAll('main img,.grid img')).filter(img=>!img.closest('dialog')&&img.getAttribute('src'));
photos.forEach(img=>img.dataset.ambientPhoto='');
const expandable=photos.filter(img=>!img.closest('a,button'));
if(!expandable.length)return;
const viewer=document.createElement('dialog');viewer.className='ambient-viewer';viewer.setAttribute('aria-label',english?'Photo viewer':'Просмотр фотографий');
const bar=document.createElement('div');bar.className='ambient-viewer-bar';
const count=document.createElement('span');
const close=document.createElement('button');close.type='button';close.textContent=english?'Close':'Закрыть';close.setAttribute('aria-label',english?'Close photo viewer':'Закрыть просмотр фотографий');bar.append(count,close);
const large=document.createElement('img');large.alt='';
const caption=document.createElement('p');
const controls=document.createElement('div');controls.className='ambient-viewer-nav';
const prev=document.createElement('button');prev.type='button';prev.textContent=english?'Previous photo':'Предыдущее фото';
const next=document.createElement('button');next.type='button';next.textContent=english?'Next photo':'Следующее фото';
controls.append(prev,next);viewer.append(bar,large,caption,controls);document.body.append(viewer);
let selected=0,opener=null;
function available(){return expandable.filter(img=>!img.closest('[hidden]'))}
function show(index){const list=available();if(!list.length)return;selected=(index+list.length)%list.length;const img=list[selected];large.src=img.currentSrc||img.src;large.alt=img.alt||'';caption.textContent=img.alt||'';count.textContent=(selected+1)+' / '+list.length;controls.hidden=list.length<2}
expandable.forEach(img=>{img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-haspopup','dialog');img.setAttribute('aria-label',(english?'Enlarge photo: ':'Увеличить фото: ')+(img.alt|| (english?'Photo':'Фотография')));function open(){opener=img;show(available().indexOf(img));viewer.showModal()}img.addEventListener('click',open);img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}})});
close.addEventListener('click',()=>viewer.close());
prev.addEventListener('click',()=>show(selected-1));next.addEventListener('click',()=>show(selected+1));
viewer.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();show(selected-1)}if(e.key==='ArrowRight'){e.preventDefault();show(selected+1)}});
viewer.addEventListener('click',e=>{if(e.target===viewer){const box=viewer.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)viewer.close()}});
viewer.addEventListener('close',()=>opener?.focus({preventScroll:true}));
let touchX=null;large.addEventListener('touchstart',e=>{touchX=e.changedTouches[0].clientX},{passive:true});large.addEventListener('touchend',e=>{if(touchX!==null&&Math.abs(e.changedTouches[0].clientX-touchX)>45)show(selected+(e.changedTouches[0].clientX<touchX?1:-1));touchX=null},{passive:true});
})();
