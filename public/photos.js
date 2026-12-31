(() => {
 const photos = [...document.querySelectorAll('.report-pics button')];
 const box = document.querySelector('#photo-view');
 const get = selector => box.querySelector(selector);
 const scroller = get('#photo-scroll'), zoom = get('#photo-zoom'), image = get('img');
 let current = 0;
 function show(i) {
   current = (i + photos.length) % photos.length;
   const button = photos[current], source = button.querySelector('img');
   const caption = button.closest('figure').querySelector('figcaption span')?.textContent;
   get('#photo-name').textContent = caption || source.alt;
   get('#photo-count').textContent = (current+1) + ' / ' + photos.length;
   zoom.classList.remove('zoomed');
   zoom.setAttribute('aria-label','放大照片');
   zoom.style.setProperty('--natural',source.getAttribute('width')+'px');
   image.alt = source.alt;
   image.src = source.src;
   const ratio = button.classList.contains('entry-crop') ? 1440/819.49 : source.getAttribute('width')/source.getAttribute('height');
   zoom.style.setProperty('--photo-ratio',ratio);
   scroller.scrollTo(0,0);
 }
 photos.forEach((b,i) => b.onclick = () => {show(i);box.showModal()});
 get('#photo-close').onclick = () => box.close();
 get('#photo-prev').onclick = () => show(current-1);
 get('#photo-next').onclick = () => show(current+1);
 zoom.onclick = e => {
   const r = image.getBoundingClientRect();
   const x = e.detail ? (e.clientX-r.left)/r.width : .5;
   const y = e.detail ? (e.clientY-r.top)/r.height : .5;
   const big = zoom.classList.toggle('zoomed');
   zoom.setAttribute('aria-label',big?'缩小照片':'放大照片');
   scroller.scrollTo(big ? x*zoom.offsetWidth-scroller.clientWidth/2 : 0,big ? y*zoom.offsetHeight-scroller.clientHeight/2 : 0);
 };
 box.addEventListener('keydown',e=>{
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
     e.preventDefault();
     show(current+(e.key==='ArrowRight'?1:-1));
   }
 });
 let start;
 scroller.addEventListener('touchstart',e=>{
   start = e.touches.length===1 && !zoom.classList.contains('zoomed') ? e.touches[0] : null;
 },{passive:true});
 scroller.addEventListener('touchend',e=>{
   if(!start) return;
   const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
   if(Math.abs(dx)>45 && Math.abs(dx)>1.5*Math.abs(dy)){
     if(e.cancelable) e.preventDefault();
     show(current+(dx<0?1:-1));
   }
   start=null;
 });
})();
