(() => {
 const clips=[...document.querySelectorAll('.oral audio')];
 const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 clips.forEach(audio=>{
   const card=audio.closest('.oral');
   const find=s=>card.querySelector(s);
   const title=find('.oral-title').textContent;
   const play=find('.oral-play'),range=find('input'),toggle=find('.oral-toggle');
   const script=find('.oral-script'),sub=find('.oral-sub');
   const bars=[...card.querySelectorAll('.oral-track i')], lines=[...script.querySelectorAll('button[data-time]')];
   const length=Number(range.max);
   let current=-1,started=false,pending=null;
   function render(time=audio.currentTime){
     const t=pending??time;
     const now=audio.ended?Math.round(length):Math.floor(t);
     range.value=t;
     find('.oral-time').textContent=stamp(now)+' / '+stamp(Math.round(length));
     range.setAttribute('aria-valuetext',now+'秒，共'+Math.round(length)+'秒');
     bars.forEach((b,i)=>b.classList.toggle('played',i*length/bars.length<t));
     const next=lines.reduce((id,line,i)=>Number(line.dataset.time)<=t+.001?i:id,0);
     if(started && next!==current){
       if(current>=0)lines[current].removeAttribute('aria-current');
       current=next;
       lines[current].setAttribute('aria-current','true');
       sub.replaceChildren(...[...lines[current].children].map(x=>x.cloneNode(true)));
     }
     sub.hidden=!started||!script.hidden;
   }
   function status(){
     play.setAttribute('aria-label',(audio.ended?'重新播放':audio.paused?'播放':'暂停')+title);
     play.querySelector('path').setAttribute('d',audio.paused?'M7 4l13 8-13 8z':'M5 4h5v16H5zm9 0h5v16h-5z');
   }
   function seek(t){
     started=true;
     if(!audio.readyState){pending=t;audio.preload='metadata'}
     else audio.currentTime=t;
     render(t);
   }
   audio.onloadedmetadata=()=>{
     if(pending!==null){audio.currentTime=pending;pending=null}
     render();
   };
   function solo(){clips.forEach(other=>{if(other!==audio&&!other.paused)other.pause()})}
   function begin(){
     started=true;solo();
     if(audio.ended)seek(0);
     audio.play().catch(error=>{
       if(error.name==='AbortError')return;
       status();current=-1;sub.hidden=false;
       sub.textContent='暂时无法播放，请重试或展开文字阅读。';
     });
     render();
   }
   play.onclick=()=>audio.paused?begin():audio.pause();
   toggle.onclick=()=>{
     script.hidden=!script.hidden;
     toggle.setAttribute('aria-expanded',String(!script.hidden));render();
   };
   range.oninput=()=>seek(Number(range.value));
   lines.forEach(line=>line.onclick=()=>{
     seek(Number(line.dataset.time));begin();
   });
   audio.onplay=()=>{solo();status()};
   audio.onpause=status;
   audio.ontimeupdate=audio.onseeked=()=>render();
   audio.onended=()=>{status();render()};
   render();
 });
})();
