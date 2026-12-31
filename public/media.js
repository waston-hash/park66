// 在数组中添加媒体。after 对应 index.html 的 data-p 段落编号。
// 示例（先加入文件，再取消注释）
// 视频可选 poster、captions（WebVTT 字幕），互动页和视频均可自定宽高比 ratio。
const mediaItems = [
 // {after: 3, type: 'video', src: 'assets/yard.mp4', poster: 'assets/yard.webp', captions: 'assets/yard.vtt', title: '走进中南一路66号'},
 // {after: 18, type: 'interactive', src: 'garden/index.html', title: '友友花园', ratio: '4/3'}
];
for(const m of mediaItems.slice().reverse()){
 const anchor=document.querySelector('article [data-p="'+m.after+'"]');
 if(!anchor)continue;
 const box=document.createElement('figure'), caption=document.createElement('figcaption');
 const isVideo=m.type==='video', el=document.createElement(isVideo?'video':'iframe');
 if(isVideo){
 el.controls=true;el.playsInline=true;el.preload='metadata';
 if(m.poster)el.poster=m.poster;
 if(m.captions){const tr=document.createElement('track');tr.kind='captions';tr.src=m.captions;tr.srclang='zh';tr.label='中文';tr.default=true;el.append(tr)}
 }else{el.loading='lazy';el.allowFullscreen=true}
 el.src=m.src;el.title=caption.textContent=m.title;
 if(m.ratio)el.style.aspectRatio=m.ratio;
 box.append(el,caption);anchor.after(box)
}
