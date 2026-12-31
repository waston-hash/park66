(()=>{
'use strict';
const $=q=>document.querySelector(q), all=q=>Array.from(document.querySelectorAll(q)),root=document.documentElement;
const panel=$('#prefs'),type=$('#type'),theme=$('#theme'),menu=$('#contents');
const prefs={theme:'light',size:0,face:'serif'};
try {Object.assign(prefs,JSON.parse(localStorage.getItem('park66-reader')))}catch{}
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const cover = $('.cover');
if ('IntersectionObserver' in window) {
 const observer = new IntersectionObserver(([entry]) => cover.classList.toggle('paused', !entry.isIntersecting));
 observer.observe(cover);
}
function apply(){
 root.dataset.breeze=prefs.breeze || (reduced.matches ? 'off' : 'on');
 all('button[data-breeze]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.breeze===root.dataset.breeze));
 root.dataset.theme=prefs.theme;
 root.dataset.face=prefs.face;
 root.style.setProperty('--scale',1+prefs.size/10);
 theme.title=prefs.theme==='night'?'切换至日间模式':'切换至夜间模式';
 theme.setAttribute('aria-label',theme.title);
 $('#size').value=Math.round(parseFloat(getComputedStyle($('article')).fontSize));
 $('#smaller').disabled=prefs.size<=-1;
 $('#larger').disabled=prefs.size>=3;
 all('[data-face]').filter(b=>b.tagName==='BUTTON').forEach(b=>b.setAttribute('aria-pressed',b.dataset.face===prefs.face));
 $('meta[name="theme-color"]').content=getComputedStyle(root).getPropertyValue('--paper').trim();
 try{localStorage.setItem('park66-reader',JSON.stringify(prefs))}catch{}
}
apply();
all('button[data-breeze]').forEach(b=>b.onclick=()=>{prefs.breeze=b.dataset.breeze;apply()});
reduced.addEventListener?.('change',()=>{delete prefs.breeze;apply()});
function adjust(change){
 const first=all('article p,article h2').find(a=>a.getBoundingClientRect().bottom>innerHeight*.33);
 const y=first?.getBoundingClientRect().top;
 change();apply();
 if(first&&y<innerHeight*.6)scrollBy({top:first.getBoundingClientRect().top-y,behavior:'instant'});
 schedule();
}
$('#smaller').onclick=()=>adjust(()=>prefs.size--);
$('#larger').onclick=()=>adjust(()=>prefs.size++);
all('button[data-face]').forEach(b=>b.onclick=()=>adjust(()=>prefs.face=b.dataset.face));
theme.onclick=()=>{prefs.theme=prefs.theme==='night'?'light':'night';apply()};
function toggle(open){panel.hidden=!open;type.setAttribute('aria-expanded',open)}
type.onclick=()=>toggle(panel.hidden);
document.addEventListener('click',e=>{if(!panel.contains(e.target)&&!type.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){toggle(false);type.focus()}});
$('#open').onclick=()=>{toggle(false);menu.showModal()};
$('#close').onclick=()=>menu.close();
menu.onclick=e=>{if(e.target.closest('a')||e.target===menu)menu.close()};
const chapters=all('article section'), links=all('nav a'),progress=$('#progress'),up=$('#up');
let pending=false,active='';
function track(){
 pending=false;
 const start=chapters[0].offsetTop-$('header').offsetHeight;
 const percentage=(scrollY-start)/Math.max(1,root.scrollHeight-innerHeight-start);
 progress.style.transform='scaleX('+Math.max(0,Math.min(1,percentage))+')';
 const section=chapters.filter(s=>s.getBoundingClientRect().top<=innerHeight*.38).pop()||chapters[0];
 if(section.id!==active){
 active=section.id;
 links.forEach(a=>a.hash==='#'+active?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
 }
 up.classList.toggle('show',scrollY>innerHeight*1.1);
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(track)}}
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',()=>{apply();schedule()});
document.fonts.ready.then(schedule);
track();
})();
