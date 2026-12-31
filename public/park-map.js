(() => {
  const map = document.getElementById('park-map');
  if (!map) return;
  const get = s => map.querySelector(s), all = s => [...map.querySelectorAll(s)];
  const dialog = get('dialog'), plan = get('.walk-scroll'), planButton = get('.walk-scroll button');
  const site = 'https://mp.weixin.qq.com/s/GaAUgXg8Lq_qxRptGoBHhg';
  const areas = [
    {name:'卡夫卡绿洲', x:240, y:172},
    {name:'幸福食堂', x:347, y:490},
    {name:'9号仓库', x:667, y:174},
    {name:'晒场', x:208, y:353},
    {name:'友友花园', x:814, y:504},
    {name:'弹珠街', x:902, y:341}
  ];
  const oasis = '图片 © 2026 玩摄堂';
  const scenes = [
    {area:0, src:'assets/oasis-court.webp', credit:oasis, title:'中庭里的座位', note:'横梁间牵着灯串，绿植和网兜悬在半空。几把折叠椅围着一张矮桌。'},
    {area:0, src:'assets/oasis-window.webp', credit:oasis, title:'汉堡店的窗口', note:'汉堡店的长窗朝着中庭打开。窗下的红墙上，用白漆写着“BURGERS”。'},
    {area:0, src:'assets/oasis-bridge.webp', credit:oasis, title:'从草坪望向连廊', note:'白色连廊横跨中庭。隔着草坪，能看见立柱后那面红墙和窗边的绿植。'},
    {area:1, src:'assets/meal-entry.jpg', focus:'50% 23%', credit:'', title:'树下的食堂入口', note:'食堂入口的木平台绕着树干铺开，斑驳的树影落在“幸福食堂”的招牌上。'},
    {area:1, src:'assets/canteen.jpg', focus:'50% 25%', credit:'', title:'玻璃门上的提示', note:'玻璃门上写着午餐和晚餐的供应时间，也标明了自选称重的价格和老年人享受的折扣。'},
    {area:1, src:'assets/meal-hall.jpg', focus:'50% 54%', credit:'', title:'走进用餐区', note:'小圆桌沿着橙色长椅排开。再往里走，几级台阶连着靠窗的一排座位。'},
    {area:2, src:'assets/community-hall.webp', credit:'画面来源　微山', title:'新建的社区活动中心', note:'两棵原有的大树被保留下来，枝叶从白色外墙上方探出。一楼的落地窗外，摆着几张木桌和椅子。'},
    {area:3, src:'assets/dance.jpg', title:'草坪上的舞会', note:'“晒场”就是卡夫卡绿洲旁的这片草坪。音乐响起，大人和孩子在草坪上围成一圈，跟着节拍跳起舞来。'},
    {area:4, src:'assets/youyou-sign.webp', focus:'50% 32%', credit:'', title:'树下的签名牌', note:'树下的白色牌子上记着花园的共创日期——2024年10月20日。一个个签名挨在一起，有人还在名字旁画了颗心。'},
    {area:5, src:'assets/marble-flower.webp', focus:'50% 21%', credit:'', title:'小山制造', note:'沿着弹珠街走，居民楼一层开着好几家小店。小山制造的玻璃窗里摆着高低不一的花器，门边是一大束干花。'},
    {area:5, src:'assets/marble-craft.webp', focus:'50% 61%', credit:'', title:'木门里的手作空间', note:'木框玻璃门向外敞着。门边的仙人掌旁，立着一块写有“手作空间”和“器物店”的小木牌。'},
    {area:5, src:'assets/marble-studio.webp', preview:'50% 0%', credit:'', title:'Studio L.', note:'这家店把手帐的用法写在了玻璃窗上。透过一行行白色的字，能看见成摞的本子和一整面陈列架。'},
    {area:5, src:'assets/marble-toys.webp', focus:'50% 13%', credit:'', title:'巴沙鱼玩具商店', note:'临窗的灯箱上写着“Die-Cast Toys”。下方的货架上，一盒盒玩具小车排得整整齐齐。'}
  ];
  const camera = '<svg viewBox="0 0 24 24"><path d="M3 6.5h4L9 4h6l2 2.5h4a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7.5a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/></svg>';
  let index = 0, mode = 'photo';
  const pins = areas.map(({name,x,y}, id) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = camera + name;
    b.style.left = x / 12.8 + '%';
    b.style.top = (y - 70) / 6.5 + '%';
    b.dataset.area = id;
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
    dialog.classList.toggle('walk-portrait', !!scene.focus);
    all('.walk-frame').forEach(el => {
      const img = new Image();
      img.alt = label;
      img.loading = dialog.open ? 'eager' : 'lazy';
      if (scene.focus || scene.preview) img.style.objectPosition = scene.focus || scene.preview;
      img.src = scene.src;
      el.replaceChildren(img);
    });
    all('.walk-controls span').forEach(el => el.textContent = String(index+1).padStart(2,'0') + ' / ' + String(scenes.length).padStart(2,'0'));
    const el = get('.walk-bottom .walk-credit');
    if (scene.credit !== undefined) el.textContent = scene.credit;
    else el.innerHTML =
        '图源　<a href="' + site + '" target="_blank" rel="noopener noreferrer">微山weshare · 看不见的“餐桌” ↗</a>';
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
      dialog.classList.remove('walk-portrait');
      planButton.classList.remove('enlarged');
      planButton.setAttribute('aria-label','放大平面图');
      get('.walk-bottom .walk-credit').textContent = '原图中“搭把手”处为幸福食堂，9号仓库为社区活动中心';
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
    get('.walk-bottom .walk-credit').textContent = enlarged ? '滑动查看细节，再点一次还原' : '原图中“搭把手”处为幸福食堂，9号仓库为社区活动中心';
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
