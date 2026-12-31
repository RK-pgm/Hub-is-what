(function(){
'use strict';
const stage=document.getElementById('showroom'),panel=document.getElementById('wardrobe');
const triggers=[...document.querySelectorAll('[data-open-studio]')];
const tabs=[...panel.querySelectorAll('[role="tab"]')];
const groups=[...panel.querySelectorAll('[role="tabpanel"]')];
let lastTrigger=null;
function open(from){
 lastTrigger=from||triggers[0];stage.classList.add('studio-open');panel.hidden=false;
 triggers.forEach(b=>b.setAttribute('aria-expanded','true'));
 document.dispatchEvent(new Event('studioopen'));
 panel.querySelector('#studioClose').focus({preventScroll:true});
 stage.scrollIntoView({block:'nearest',behavior:'instant'})
}
function close(){
 stage.classList.remove('studio-open');panel.hidden=true;
 triggers.forEach(b=>b.setAttribute('aria-expanded','false'));
 (lastTrigger||triggers[0]).focus({preventScroll:true})
}
function tab(i,focus=false){
 tabs.forEach((t,k)=>{t.setAttribute('aria-selected',String(k===i));t.tabIndex=k===i?0:-1});
 groups.forEach((g,k)=>g.hidden=k!==i);
 if(focus)tabs[i].focus()
}
triggers.forEach(b=>b.addEventListener('click',()=>stage.classList.contains('studio-open')?close():open(b)));
panel.querySelector('#studioClose').addEventListener('click',close);
tabs.forEach((t,i)=>{
 t.addEventListener('click',()=>tab(i));
 t.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();
  tab(e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length,true)
 })
});
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&stage.classList.contains('studio-open')&&!document.getElementById('panel').classList.contains('open')){e.preventDefault();close()}
});
tab(0);
})();
