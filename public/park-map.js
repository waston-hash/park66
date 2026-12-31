(() => {
  const map = document.getElementById('park-map');
  if (!map) return;
  const get = s => map.querySelector(s), all = s => [...map.querySelectorAll(s)];
  const dialog = get('dialog'), plan = get('.walk-scroll'), planButton = get('.walk-scroll button');
  const site = 'https://mp.weixin.qq.com/s/GaAUgXg8Lq_qxRptGoBHhg';
  const areas = [
    {name:'卡夫卡绿洲', x:240, y:176},
    {name:'晒场', x:225, y:370},
    {name:'友友花园', x:814, y:504}
  ];
  // 照片沿用原文件。frame 为显示范围（原图中的左、上、宽度百分比），统一按 16:9 取景。
  const scenes = [
    {area:0, src:'assets/burger.jpg', frame:[29.7,56.8,46], credit:'玩摄堂', title:'汉堡店的窗口', note:'一扇长窗朝着院子打开。窗下的红墙上，用白漆写着大大的“BURGERS”。'},
    {area:0, src:'assets/atrium.jpg', frame:[14,0,70], credit:'玩摄堂', title:'抬头看中庭', note:'灯串从横梁下穿过，几篮绿植悬在半空。阳光透过顶棚，照进了中庭。'},
    {area:0, src:'assets/ledge.png', frame:[0,7,100], title:'长在柱子上的桌子', note:'一条橙色绑带把木桌固定在水泥柱上。柱子上还写着“小狗请坐”。'},
    {area:0, src:'assets/passage.jpg', frame:[9,56.8,46], credit:'玩摄堂', title:'连廊下的红墙', note:'从草坪这边望过去，红色店面和一丛绿植并排藏在白色立柱后。'},
    {area:0, src:'assets/banner.jpg', title:'从草坪望进去', note:'两根白柱之间挂起了“看不见的餐桌”活动海报，左侧露出一角红色店面。'},
    {area:1, src:'assets/dance.jpg', title:'草坪上的舞会', note:'海报前的这块草地上，大人和孩子跟着音乐跳起舞来。'},
    {area:1, src:'assets/lawn.jpg', title:'牵手围成一圈', note:'草坪边搭起了白帐篷，参加身体剧场的人们在帐篷前手拉手围成一圈。'},
    {area:2, src:'assets/exhibit.jpg', title:'楼下的露天展览', note:'草坪边挂起一排展板。越过展板往上看，就是居民家的阳台和窗户。'},
    {area:2, src:'assets/poster.jpg', frame:[0,17,100], title:'走近一张展板', note:'从家里的饭桌到街边的小摊，展板用一幅幅小画讲述人们在哪里吃饭。'}
  ];
  const camera = '<svg viewBox="0 0 24 24"><path d="M3 6.5h4L9 4h6l2 2.5h4a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7.5a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/></svg>';
  let index = 0, mode = 'photo';
  const pins = areas.map(({name,x,y}, id) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = camera + name;
    b.style.left = x / 12.8 + '%';
    b.style.top = (y - 70) / 6.5 + '%';
    b.title = '查看' + name + '实景';
    b.onclick = () => {
      const next = scenes[index].area === id && scenes[index+1]?.area === id ? index+1 : scenes.findIndex(s => s.area === id);
      show(next);
    };
    get('.walk-pins').appendChild(b);
    return b;
  });
  all('.walk-controls').forEach(el => {
    el.innerHTML = '<button type="button" aria-label="上一张实景"><svg viewBox="0 0 24 24"><path d="M20 12H4l7-7m-7 7 7 7"/></svg></button><span></span><button type="button" aria-label="下一张实景"><svg viewBox="0 0 24 24"><path d="M4 12h16l-7-7m7 7-7 7"/></svg></button>';
    el.firstElementChild.onclick = () => show(index-1);
    el.lastElementChild.onclick = () => show(index+1);
  });
  function show(i) {
    index = (i + scenes.length) % scenes.length;
    const scene = scenes[index], location = areas[scene.area].name;
    const label = location + ' · ' + scene.title;
    pins.forEach((b,n) => b.setAttribute('aria-pressed',String(n === scene.area)));
    get('.walk-location').textContent = location;
    get('.walk-title').textContent = scene.title;
    get('.walk-description').textContent = scene.note;
    get('.walk-photo').setAttribute('aria-label','放大实景图，' + label);
    get('.walk-bar strong').textContent = label;
    all('.walk-frame').forEach(el => {
      const img = new Image();
      img.alt = scene.title;
      img.loading = 'lazy';
      if (scene.frame) {
        const [x,y,w] = scene.frame;
        img.style.width = 10000/w + '%';
        img.style.transform = 'translate(-' + x + '%, -' + y + '%)';
        img.className = 'walk-detail';
      }
      img.src = scene.src;
      el.replaceChildren(img);
    });
    all('.walk-controls span').forEach(el => el.textContent = String(index+1).padStart(2,'0') + ' / ' + String(scenes.length).padStart(2,'0'));
    all('.walk-credit').forEach(el => {
      el.innerHTML = scene.credit ? '图片 © 2026 ' + scene.credit + '（局部）' :
        '图源　<a href="' + site + '" target="_blank" rel="noopener noreferrer">微山weshare · 看不见的“餐桌” ↗</a>';
    });
  }
  function open(kind) {
    mode = kind;
    const isPlan = kind === 'plan';
    plan.hidden = !isPlan;
    get('.walk-full').hidden = isPlan;
    get('.walk-bottom .walk-controls').hidden = isPlan;
    dialog.classList.toggle('plan-open',isPlan);
    if (isPlan) {
      get('.walk-bar strong').textContent = '微山·66 公园平面图';
      planButton.classList.remove('enlarged');
      planButton.setAttribute('aria-label','放大平面图');
      get('.walk-bottom .walk-credit').textContent = '点图放大，滑动查看细节';
    } else show(index);
    dialog.showModal();
    if (isPlan) plan.scrollTo(0,0);
  }
  planButton.onclick = e => {
    const box = planButton.getBoundingClientRect();
    const x = e.detail ? (e.clientX-box.left)/box.width : .5;
    const y = e.detail ? (e.clientY-box.top)/box.height : .5;
    const enlarged = planButton.classList.toggle('enlarged');
    planButton.setAttribute('aria-label', enlarged ? '缩小平面图' : '放大平面图');
    get('.walk-bottom .walk-credit').textContent = enlarged ? '滑动查看细节，再点一次还原' : '点图放大，滑动查看细节';
    plan.scrollTo(x * planButton.offsetWidth - plan.clientWidth/2,y * planButton.offsetHeight - plan.clientHeight/2);
  };
  get('.see-plan').onclick = () => open('plan');
  get('.walk-photo').onclick = () => open('photo');
  get('.walk-close').onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close() };
  map.addEventListener('keydown', e => {
    if (dialog.open && mode === 'plan') return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      show(index + (e.key === 'ArrowRight' ? 1 : -1));
      if (pins.includes(e.target)) pins[scenes[index].area].focus({preventScroll:true});
    }
  });
  all('.walk-photo,.walk-full').forEach(el => {
    let start;
    el.addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null },{passive:true});
    el.addEventListener('touchend', e => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)*1.4) {
        if (e.cancelable) e.preventDefault();
        show(index + (dx<0 ? 1 : -1));
      }
      start = null;
    });
  });
  show(0);
})();
