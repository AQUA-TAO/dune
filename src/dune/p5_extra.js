/* ============ 沙丘 · p5 特效、声效、BGM 与初始化（v3.0） ============ */

const DuneFX = {
  _raf: null, _mode: 'login', _bg: null,
  start(){ this._bg = document.getElementById('bgCanvas'); this._loop(); },
  stop(){ if (this._raf) cancelAnimationFrame(this._raf); this._raf = null; },
  setMode(m){ this._mode = m; },

  _loop(){
    const cv = this._bg; if (!cv) return;
    const ctx = cv.getContext('2d');
    /* v3.2 像素化：沙丘低清离屏+nearest 放大（阶梯色带）、沙粒改方块粒子；
       v3.1 性能保留：30fps 节流 / 页面隐藏暂停 / 离屏缓存 */
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let W = 0, H = 0, parts = [], _dunes = null, _lastT = 0;
    const buildDunes = () => {
      const oc = document.createElement('canvas');
      oc.width = Math.max(2, Math.round(W / 6)); oc.height = Math.max(2, Math.round(H / 6));
      const c2 = oc.getContext('2d');
      const w2 = oc.width, h2 = oc.height;
      const gold = [232, 176, 75];
      c2.beginPath(); c2.fillStyle = `rgba(${gold[0]},${gold[1]},${gold[2]},.05)`;
      c2.moveTo(0, h2); c2.bezierCurveTo(w2*.22, h2*.94, w2*.4, h2*.9, w2*.62, h2*.965); c2.bezierCurveTo(w2*.8, h2*.985, w2*.9, h2*.98, w2, h2); c2.closePath(); c2.fill();
      c2.beginPath(); c2.fillStyle = `rgba(${gold[0]},${gold[1]},${gold[2]},.032)`;
      c2.moveTo(0, h2); c2.bezierCurveTo(w2*.3, h2*.96, w2*.55, h2*.92, w2, h2*.975); c2.lineTo(w2, h2); c2.closePath(); c2.fill();
      return oc;
    };
    const resize = () => {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      _dunes = buildDunes();
    };
    resize(); window.addEventListener('resize', resize);
    const N = () => this._mode === 'login' ? 42 : 16;
    const spawn = () => {
      for (let i = parts.length; i < N(); i++) parts.push({x:Math.random()*W, y:Math.random()*H, r:2+((Math.random()*2)|0), s:.12+Math.random()*.35, a:.16+Math.random()*.32, ph:Math.random()*6.28});
      while (parts.length > N()) parts.pop();
    };
    spawn();
    const tick = (t) => {
      this._raf = requestAnimationFrame(tick);
      if (document.hidden){ _lastT = t; return; }              // 页面不可见：零开销
      if (t - _lastT < 30){ return; }                          // ~30fps 节流
      const dt = Math.max(16, t - _lastT); _lastT = t;
      const col = [232, 176, 75];
      ctx.clearRect(0, 0, W, H);
      if (_dunes) ctx.drawImage(_dunes, 0, 0, W, H);           // 低清沙丘 nearest 放大（像素阶梯）
      const low = document.body.classList.contains('dune-low-motion');
      const mv = dt / 32;
      for (const p of parts){
        if (!low){ p.x += p.s * mv; p.y += p.s * .42 * mv;
          if (p.x > W + 4){ p.x = -4; p.y = Math.random()*H; }
          if (p.y > H + 4){ p.y = -4; } }
        const tw = low ? 1 : .55 + .45 * Math.sin(t/900 + p.ph);
        ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${(p.a*tw).toFixed(3)})`;
        ctx.fillRect(p.x, p.y, p.r, p.r);                      // 像素方块沙粒
      }
    };
    this._raf = requestAnimationFrame(tick);
  },

  /* ============ v3.3 沙塔 · 主题粒子版 ============
     主题粒子：星夜=星星 / 黎明=沙粒 / 绿洲=水滴 / 余烬=火焰 / 长城=砖块
     / 金字塔=小金字塔 / 卢浮宫=高卢雄鸡 / 冬宫=雪花
     交互：收入堆高（顶冒粒子+弹升）、支出变矮（微压）、点击崩塌散开+音效+自动重筑 */
  tower(cv, netWorth){
    if (!cv) return;
    this._towerCv = cv; this._towerNw = netWorth;
    const ctx = cv.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let raf = null, _lastT = 0;
    let _static = null, _staticKey = '';
    // 脉冲状态在实例字段 this._tp（towerNudge 跨方法触发）
    let _burst = null;                                   // 崩塌散开粒子
    const themeId = () => STORE.settings.theme || 'starry';
    /* —— 主题粒子绘制（ctx，网格 px，类型） —— */
    const drawParticle = (c2, x, y, s, kind, a) => {
      const g = Math.round, al = a === undefined ? 1 : a;
      switch (kind){
        case 'star':     // 星星：十字光点
          c2.fillStyle = `rgba(243,211,138,${al})`;
          c2.fillRect(x - g(s/2), y - s, s, s*3); c2.fillRect(x - s, y - g(s/2), s*3, s);
          c2.fillStyle = `rgba(255,255,255,${al})`; c2.fillRect(x - g(s/2), y - g(s/2), s, s);
          break;
        case 'sand':     // 沙粒
          c2.fillStyle = `rgba(232,176,75,${al})`; c2.fillRect(x - g(s/2), y - g(s/2), s, s);
          c2.fillStyle = `rgba(243,211,138,${al*.8})`; c2.fillRect(x - g(s/2), y - g(s/2), g(s/2), g(s/2));
          break;
        case 'drop':     // 水滴：竖菱
          c2.fillStyle = `rgba(79,214,165,${al})`;
          c2.beginPath(); c2.moveTo(x, y - s); c2.lineTo(x + g(s*.7), y + g(s*.6)); c2.lineTo(x, y + s); c2.lineTo(x - g(s*.7), y + g(s*.6)); c2.closePath(); c2.fill();
          c2.fillStyle = `rgba(220,255,245,${al*.85})`; c2.fillRect(x - g(s/2), y - g(s/3), g(s/3), g(s/3));
          break;
        case 'flame':    // 火焰：三层方块
          c2.fillStyle = `rgba(255,107,60,${al})`; c2.fillRect(x - s, y - s, s*2, s*2);
          c2.fillStyle = `rgba(255,158,61,${al})`; c2.fillRect(x - g(s*.6), y - s*1.6, g(s*1.2), s*2);
          c2.fillStyle = `rgba(255,236,170,${al})`; c2.fillRect(x - g(s/2), y - s*1.9, s, s);
          break;
        case 'brick':    // 砖块
          c2.fillStyle = `rgba(200,70,45,${al})`; c2.fillRect(x - s, y - g(s*.55), s*2, g(s*1.1));
          c2.fillStyle = `rgba(235,238,242,${al*.7})`; c2.fillRect(x - s, y - g(s*.55), s*2, g(s*.35));
          c2.fillStyle = `rgba(43,49,56,${al})`; c2.fillRect(x - g(s/2), y - g(s*.15), s, g(s*.3));
          break;
        case 'pyramid':  // 小金字塔：三阶
          c2.fillStyle = `rgba(232,176,75,${al})`;
          c2.fillRect(x - s, y + g(s*.5), s*2, g(s*.5));
          c2.fillRect(x - g(s*.66), y, g(s*1.32), g(s*.5));
          c2.fillRect(x - g(s*.34), y - g(s*.55), g(s*.68), g(s*.5));
          c2.fillStyle = `rgba(243,211,138,${al*.9})`; c2.fillRect(x - g(s/3), y - g(s*.4), g(s/3), g(s*.4));
          break;
        case 'rooster':  // 高卢雄鸡：6x6 像素位图
          { const M = [
            [0,0,0,1,0,0],[0,0,0,1,2,0],[0,3,3,3,2,0],[0,3,3,3,3,3],[3,0,3,3,3,3],[0,0,3,3,3,0]];
            const COLS = [null, '#d9402a', '#f3c33a', '#f2ede2'];
            const u = Math.max(1, Math.round(s/1.6));
            for (let r = 0; r < 6; r++) for (let q = 0; q < 6; q++){ const v = M[r][q]; if (v){ c2.fillStyle = COLS[v]; c2.globalAlpha = al; c2.fillRect(x - u*3 + q*u, y - u*3 + r*u, u, u); c2.globalAlpha = 1; } } }
          break;
        case 'snow':     // 雪花：六向
          c2.fillStyle = `rgba(220,240,255,${al})`;
          c2.fillRect(x - g(s/2), y - s*2, s, s*4); c2.fillRect(x - s*2, y - g(s/2), s*4, s);
          c2.fillStyle = `rgba(255,255,255,${al*.9})`; c2.fillRect(x - s, y - s, s*2, s*2);
          break;
        default: c2.fillStyle = `rgba(232,176,75,${al})`; c2.fillRect(x - g(s/2), y - g(s/2), s, s);
      }
    };
    const PARTICLES = { starry:'star', dawn:'sand', oasis:'drop', ember:'flame', greatwall:'brick', pyramid:'pyramid', louvre:'rooster', petersburg:'snow' };
    const kindOf = () => PARTICLES[themeId()] || 'sand';
    /* —— v3.4 等距 2.5D 沙塔：菱形基座 + 阶梯分层 + 暖沙三面色 + 沙砾颗粒 + 远景剪影 —— */
    /* —— v3.4.1 全分辨率等距 2.5D 沙塔：硬边轮廓 + 三面色 + 2px 沙砾块 —— */
    const buildStatic = (W, H, cx, baseY, h, nw) => {
      const oc = document.createElement('canvas');
      oc.width = Math.max(2, Math.round(W * dpr)); oc.height = Math.max(2, Math.round(H * dpr));
      const c2 = oc.getContext('2d');
      c2.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cx2 = cx, by2 = baseY;
      const BW = Math.max(40, W * .30);                                  // 底层菱形全宽（2:1 等距）
      const L = Math.max(4, Math.min(9, Math.round(h / (H * .075))));   // 阶梯层数随塔高
      const lh = Math.max(8, (h * .82) / L);                            // 每层屏幕高
      let accent = '#e8b04b';
      try { accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || accent; } catch(e){}
      const LINE = 'rgba(64,46,26,.92)';
      /* 地面菱形基座（暖沙 + 颗粒） */
      c2.fillStyle = '#b7a68e';
      c2.beginPath(); c2.moveTo(cx2, by2 - BW * .75); c2.lineTo(cx2 + BW * 1.5, by2);
      c2.lineTo(cx2, by2 + BW * .75); c2.lineTo(cx2 - BW * 1.5, by2); c2.closePath(); c2.fill();
      c2.strokeStyle = LINE; c2.lineWidth = 2; c2.stroke();
      for (let i = 0; i < 34; i++){ const a = Math.random() * 6.283, r = Math.random() * BW * 1.35;
        c2.fillStyle = Math.random() < .5 ? 'rgba(120,95,60,.35)' : 'rgba(255,240,210,.4)';
        const gx = Math.round(cx2 + Math.cos(a) * r), gy = Math.round(by2 + Math.sin(a) * r * .5);
        c2.fillRect(gx, gy, 2, 2); }
      /* 远景小金字塔剪影（三角轮廓，空气透视） */
      c2.globalAlpha = .8;
      const mx = cx2 - BW * 1.25, mw = BW * .72, mh = BW * .62;
      c2.fillStyle = '#6f5c40';
      c2.beginPath(); c2.moveTo(mx, by2 - mh); c2.lineTo(mx + mw * .55, by2); c2.lineTo(mx - mw * .55, by2); c2.closePath(); c2.fill();
      c2.fillStyle = '#5c4c34';
      c2.beginPath(); c2.moveTo(mx, by2 - mh); c2.lineTo(mx, by2); c2.lineTo(mx - mw * .55, by2); c2.closePath(); c2.fill();
      c2.strokeStyle = 'rgba(50,36,22,.85)'; c2.lineWidth = 1.5;
      c2.beginPath(); c2.moveTo(mx, by2 - mh); c2.lineTo(mx + mw * .55, by2); c2.stroke();
      c2.globalAlpha = 1;
      /* 阶梯塔身（画家算法：底→顶，每层左面→右面→顶面，硬边描线） */
      for (let i = 0; i < L; i++){
          const Wi = BW * (1 - i * .12);
          const yT = by2 - (i + 1) * lh, yB = yT + lh;
          /* 左面 */
          c2.fillStyle = '#d4b585';
          c2.beginPath(); c2.moveTo(cx2 - Wi / 2, yT); c2.lineTo(cx2, yT + Wi / 4);
          c2.lineTo(cx2, yB + Wi / 4); c2.lineTo(cx2 - Wi / 2, yB); c2.closePath(); c2.fill();
          c2.strokeStyle = LINE; c2.lineWidth = 1.8; c2.stroke();
          /* 右面 */
          c2.fillStyle = '#8a7248';
          c2.beginPath(); c2.moveTo(cx2, yT + Wi / 4); c2.lineTo(cx2 + Wi / 2, yT);
          c2.lineTo(cx2 + Wi / 2, yB); c2.lineTo(cx2, yB + Wi / 4); c2.closePath(); c2.fill(); c2.stroke();
          /* 顶面（菱形 + 顶棱高光） */
          c2.fillStyle = '#f7ecd0';
          c2.beginPath(); c2.moveTo(cx2, yT - Wi / 4); c2.lineTo(cx2 + Wi / 2, yT);
          c2.lineTo(cx2, yT + Wi / 4); c2.lineTo(cx2 - Wi / 2, yT); c2.closePath(); c2.fill(); c2.stroke();
          c2.strokeStyle = 'rgba(255,248,225,.8)'; c2.lineWidth = 1.5;
          c2.beginPath(); c2.moveTo(cx2, yT - Wi / 4); c2.lineTo(cx2 + Wi / 2, yT); c2.stroke();
          /* 沙砾颗粒（2px 方块块） */
          const n = Math.round(Wi * lh / 55);
          for (let q = 0; q < n; q++){ const gx = cx2 + (Math.random() - .5) * Wi * .9, gy = yT + 2 + Math.random() * (lh - 4);
            c2.fillStyle = Math.random() < .5 ? 'rgba(110,85,55,.4)' : 'rgba(255,243,215,.5)';
            c2.fillRect(Math.round(gx), Math.round(gy), 2, 2); }
          /* 顶面菱形颗粒 */
          const tn = Math.round(Wi / 9);
          for (let q = 0; q < tn; q++){ const a = Math.random() * 6.283, rr = Math.random() * Wi * .4;
            c2.fillStyle = Math.random() < .5 ? 'rgba(110,85,55,.35)' : 'rgba(255,248,225,.55)';
            c2.fillRect(Math.round(cx2 + Math.cos(a) * rr), Math.round(yT + Wi / 8 + Math.sin(a) * rr * .5), 2, 2); }
          /* 主题色碎片点缀 */
          if (i % 2 === 1){ c2.fillStyle = accent; c2.globalAlpha = .85;
            c2.fillRect(Math.round(cx2 - Wi * .2), Math.round(yT + Wi / 9), 3, 3);
            c2.fillRect(Math.round(cx2 + Wi * .12), Math.round(yT + Wi / 11), 2, 2); c2.globalAlpha = 1; }
        }
        /* 塔顶主题粒子（塔尖上方留白处，不遮挡塔体） */
        c2.fillStyle = 'rgba(255,240,190,.25)'; c2.beginPath(); c2.arc(cx2, by2 - L * lh - 16, 9, 0, 6.283); c2.fill();drawParticle(c2, Math.round(cx2), Math.round(by2 - L * lh - 16), 5, kindOf(), 1);
        c2.font = 'bold 10px DunePix, monospace';
        c2.fillStyle = 'rgba(90,70,40,.95)'; c2.textAlign = 'center';
        c2.fillText('塔高 ' + fmt(nw) + ' 元', cx2, Math.round(by2 - L * lh - 26));
        return oc;
      };
    const draw = (t) => {
        if (!cv.isConnected){ if (raf) cancelAnimationFrame(raf); return; }
        raf = requestAnimationFrame(draw);
        if (document.hidden){ _lastT = t; return; }
        if (t - _lastT < 38){ return; }                            // ~24fps
        _lastT = t;
        const W = cv.clientWidth, H = cv.clientHeight;
        if (cv.width !== Math.round(W*dpr) || cv.height !== Math.round(H*dpr)){ cv.width = Math.round(W*dpr); cv.height = Math.round(H*dpr); }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = false;
        const low = document.body.classList.contains('dune-low-motion');
        const cx = W/2, baseY = H * .93;
        const nw = Math.max(0, this._towerNw !== undefined ? this._towerNw : netWorth);
        const hMax = H * .62;
        const h0 = hMax * (0.2 + 0.8 * Math.min(1, Math.sqrt(nw) / 158));
        if (!this._tp) this._tp = { v: 0, vv: 0, t: 0 };
        const tp = this._tp;
        if (tp.t > 0){ tp.t = Math.max(0, tp.t - 38); tp.v = tp.v * .92 + tp.vv * .08; }
        else { tp.v *= .9; if (Math.abs(tp.v) < .3) tp.v = 0; }
        const h = Math.max(10, h0 + tp.v);
        const key = W + '_' + h.toFixed(1) + '_' + nw.toFixed(0) + '_' + themeId();
        if (key !== _staticKey){ _static = buildStatic(W, H, cx, baseY, h, nw); _staticKey = key; }
        ctx.clearRect(0, 0, W, H);
        if (_static) ctx.drawImage(_static, 0, 0, W, H);
        const topY = baseY - h;
        const kind = kindOf();
        if (!low){
          const wBase = Math.max(30, W * .16);
          for (let i = 0; i < 6; i++){                            // 漂浮主题粒子
            const ph = (t / 1400 + i * .57) % 1;
            const px2 = cx + Math.sin(i * 2.7 + ph * 4) * (wBase / 2 + 18);
            const py = topY - 26 + ph * (h + 30);
            drawParticle(ctx, px2, py, 3, kind, (1 - ph) * .8);
          }
        }
        if (_burst){                                               // 崩塌散开粒子
          _burst = _burntDraw(ctx, _burst, t);
          if (!_burst && this._tp){ this._tp.v = 0; }
        }
      };
    const _burntDraw = (ctx2, parts, t) => {
      const alive = [];
      for (const p of parts){
        p.x += p.vx; p.y += p.vy; p.vy += .55; p.rot += p.vr;
        if (p.y < 230) alive.push(p);
        ctx2.save(); ctx2.translate(p.x, p.y);
        drawParticle(ctx2, 0, 0, p.s, p.k, Math.max(0, 1 - p.y / 230));
        ctx2.restore();
      }
      return alive.length ? alive : null;
    };
    raf = requestAnimationFrame(draw);
    if (!cv.dataset.towerBound){
      cv.dataset.towerBound = '1';
      cv.style.cursor = 'pointer';
      cv.title = '点击沙塔：崩塌重筑';
      cv.addEventListener('click', () => this.towerCollapse(cv, this._towerNw));
    }
  },
  /* 点击崩塌：粒子散开 + 音效，塔高归零后随 key 变化自动重筑 */
  towerCollapse(cv, nwVal){
    if (this._collapsing) return;
    this._collapsing = true;
    DuneSFX.wake();
    DuneSFX.sand(16); DuneSFX.gavel();
    setTimeout(() => DuneSFX.sand(10), 260);
    const cv2 = cv || this._towerCv;
    const parts = [];
    const kinds = { starry:'star', dawn:'sand', oasis:'drop', ember:'flame', greatwall:'brick', pyramid:'pyramid', louvre:'rooster', petersburg:'snow' };
    const k = kinds[STORE.settings.theme || 'starry'] || 'sand';
    const W = cv2.clientWidth, H = cv2.clientHeight, cx = W/2, baseY = H * .93;
    const nw = Math.max(0, this._towerNw !== undefined ? this._towerNw : nwVal);
    const h = Math.min(H * .62, Math.sqrt(nw) / 158 * H * .62);
    for (let i = 0; i < 26; i++){
      const a = (Math.random() - .5) * 2.6;
      parts.push({ x: cx + (Math.random() - .5) * 60, y: baseY - Math.random() * Math.max(10, h),
        vx: Math.sin(a) * (1.4 + Math.random() * 2.6), vy: -(2 + Math.random() * 3.2),
        vr: (Math.random() - .5) * .3, rot: 0, s: 2 + ((Math.random() * 2) | 0), k: k });
    }
    this._towerCv = cv2; this._towerNw = 0;         // 归零触发静态层重建（塔暂消失）
    setTimeout(() => { this._towerNw = nw; this._collapsing = false; }, 950);   // 重筑
    // 散开粒子绘制挂在 tower 主循环：借 _burst 字段（主循环每帧调）
    const ctx = cv2.getContext('2d');
    const step = () => {
      const alive = [];
      for (const p of parts){
        p.x += p.vx; p.y += p.vy; p.vy += .55;
        if (p.y < 230) alive.push(p);
        ctx.save(); ctx.translate(p.x, p.y);
        ctx.fillStyle = 'rgba(232,176,75,.9)';
        ctx.fillRect(-p.s, -p.s, p.s*2, p.s*2);
        ctx.restore();
      }
      if (alive.length) requestAnimationFrame(step);
    };
    step();
  },
  /* 收入/支出脉冲：+1 顶冒粒子弹升、-1 微压回位 */
  towerNudge(dir){
    if (!this._towerCv || document.body.classList.contains('dune-low-motion')) return;
    if (!this._tp) this._tp = { v: 0, vv: 0, t: 0 }; this._tp.vv = dir > 0 ? 10 : -8; this._tp.t = 600;
    if (dir > 0) DuneSFX.coin();
  },
  /* v3.3 补回：金额滚动动画 / 按键脉冲 / 沙落动效（tower 重写时误删） */
  animMoney(el, val){
    if (!el) return;
    const t0 = performance.now(), dur = 700, from = 0;
    const low = document.body.classList.contains('dune-low-motion');
    if (low){ el.textContent = fmt(val); return; }
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (val - from) * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  },
  keyPulse(){
    const b = document.activeElement;
    if (b && b.classList && b.classList.contains('numk')){ b.animate([{ transform:'translateY(0)' }, { transform:'translateY(2px)' }, { transform:'translateY(0)' }], { duration: 130 }); }
  },
  sandDrop(){
    this.brickDust(innerWidth * .5 + (Math.random() - .5) * 120, innerHeight * .72, 7);
  },
  brickDust(x, y, n){
    if (document.body.classList.contains('dune-low-motion')) return;
    const cnt = n || 5;
    for (let i = 0; i < cnt; i++){
      const d = document.createElement('div');
      d.className = 'brick-dust';
      d.style.left = (x + (Math.random()*36 - 18)) + 'px';
      d.style.top = (y - 4 + Math.random()*8) + 'px';
      document.body.appendChild(d);
      const dx = (Math.random()*44 - 22), dy = 30 + Math.random()*46, rot = Math.random()*200 - 100;
      d.animate([
        {transform:'translate(0,0) rotate(0deg)', opacity:.9},
        {transform:'translate(' + dx*.6 + 'px,' + (-dy*.35) + 'px) rotate(' + rot*.5 + 'deg)', opacity:.7, offset:.4},
        {transform:'translate(' + dx + 'px,' + dy + 'px) rotate(' + rot + 'deg)', opacity:0}
      ], {duration: 620 + Math.random()*260, easing:'cubic-bezier(.2,.6,.6,1)'});
      setTimeout(() => d.remove(), 950);
    }
  }
};

/* ================================================================
   沙之声 · DuneSFX（短音效：沙落/金币/吱呀/落锤）
   ================================================================ */
const DuneSFX = {
  ctx: null, master: null,
  get on(){ return STORE.settings.sound !== false; },
  _init(){
    if (this.ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = .5;
      this.master.connect(this.ctx.destination);
      return true;
    } catch(e){ return false; }
  },
  wake(){ this._init(); if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
  _noiseBuf(sec){
    const n = Math.floor(this.ctx.sampleRate * sec);
    const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random()*2 - 1;
    return buf;
  },
  sand(grains){
    if (!this.on || !this._init()) return;
    this.wake();
    const g = grains || 9;
    for (let i = 0; i < g; i++){
      const t0 = this.ctx.currentTime + Math.random()*0.55;
      const src = this.ctx.createBufferSource();
      src.buffer = this._noiseBuf(0.1 + Math.random()*0.12);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2600 + Math.random()*3400;
      bp.Q.value = .9;
      const gain = this.ctx.createGain();
      const v = .045 + Math.random()*.11;
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(v, t0 + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, t0 + .1 + Math.random()*.14);
      src.connect(bp); bp.connect(gain); gain.connect(this.master);
      src.start(t0); src.stop(t0 + .3);
    }
  },
  coin(){
    if (!this.on || !this._init()) return;
    this.wake();
    const t0 = this.ctx.currentTime;
    [2450, 3520, 5230].forEach((f, i) => {
      const o = this.ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(f * (1 + (Math.random()-.5)*.02), t0);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(.14/(i+1), t0 + .006);
      gain.gain.exponentialRampToValueAtTime(.0001, t0 + .34 - i*.07);
      o.connect(gain); gain.connect(this.master);
      o.start(t0 + i*.012); o.stop(t0 + .5);
    });
  },
  creak(){
    if (!this.on || !this._init()) return;
    this.wake();
    const t0 = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(560, t0);
    o.frequency.exponentialRampToValueAtTime(320, t0 + .28);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 1400;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(.075, t0 + .05);
    gain.gain.setValueAtTime(.075, t0 + .2);
    gain.gain.exponentialRampToValueAtTime(.0001, t0 + .34);
    o.connect(lp); lp.connect(gain); gain.connect(this.master);
    o.start(t0); o.stop(t0 + .4);
  },
  gavel(){
    if (!this.on || !this._init()) return;
    this.wake();
    const t0 = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(120, t0);
    o.frequency.exponentialRampToValueAtTime(55, t0 + .22);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(.4, t0);
    gain.gain.exponentialRampToValueAtTime(.0001, t0 + .3);
    o.connect(gain); gain.connect(this.master);
    o.start(t0); o.stop(t0 + .34);
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuf(.4);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = .6;
    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(.12, t0 + .05);
    g2.gain.exponentialRampToValueAtTime(.0001, t0 + .5);
    src.connect(bp); bp.connect(g2); g2.connect(this.master);
    src.start(t0 + .05); src.stop(t0 + .55);
  },
  pour(){ this.sand(14); setTimeout(() => this.coin(), 380); },
  book(){ this.sand(9); },
  unlock(){ this.sand(5); }
};

/* ================================================================
   沙之乐 · DuneBGM —— 主题背景音乐（v3.1：内嵌免版权音频文件）
   每主题一首 60 秒循环曲（Pixabay Content License：免费商用·无需署名）
   由 <audio> 元素解码播放，取代 v3.0 的 Web Audio 程序化合成：
   零 CPU 持续开销（合成引擎每秒创建几十个振荡器节点），音质同步升级
   ================================================================ */
const DuneBGM = {
  _audio: null, playing: false, themeId: null, _fadeT: null,

  track(){ return (typeof MEDIA_BGM !== 'undefined') ? MEDIA_BGM[this.themeId] : null; },

  _el(){
    if (!this._audio){
      this._audio = new Audio();
      this._audio.loop = true;          // 60s 循环段无缝 looping
      this._audio.preload = 'auto';
    }
    return this._audio;
  },
  _vol(){ return Math.max(.02, Math.min(1, STORE.settings.bgmVol || .35)); },

  start(themeId){
    if (!STORE.settings.bgm) return;
    const t = (typeof MEDIA_BGM !== 'undefined') ? MEDIA_BGM[themeId] : null;
    if (!t) return;
    DuneSFX.wake();
    if (this.playing && this.themeId === themeId) return;
    const a = this._el();
    clearInterval(this._fadeT);
    a.src = t.url; a.loop = true; a.volume = 0;
    this.themeId = themeId; this.playing = true;
    const v = this._vol();
    const p = a.play();
    if (p && p.catch) p.catch(() => {});          // autoplay 策略：等首次手势触发 resume()
    this._fadeT = setInterval(() => {             // 2.5 秒淡入
      if (!this.playing){ clearInterval(this._fadeT); return; }
      if (a.volume >= v - .015){ a.volume = v; clearInterval(this._fadeT); }
      else a.volume = Math.min(v, +(a.volume + .02).toFixed(3));
    }, 160);
  },

  stop(quick){
    clearInterval(this._fadeT);
    if (!this._audio || !this.playing) return;
    const a = this._audio;
    if (quick){ a.pause(); this.playing = false; return; }
    this._fadeT = setInterval(() => {             // 1.2 秒淡出
      if (a.volume <= .035 || a.paused){ a.pause(); this.playing = false; clearInterval(this._fadeT); a.volume = this._vol(); }
      else a.volume = Math.max(0, +(a.volume - .04).toFixed(3));
    }, 90);
  },

  /* 手势解锁后被调用：用户设置了 BGM 却因 autoplay 策略没能自动响起来 */
  resume(){ if (STORE.settings.bgm && !this.playing) this.start(STORE.settings.theme); },

  setTheme(themeId){ if (this.playing && themeId !== this.themeId) this.start(themeId); },
  setVol(){ if (this._audio && this.playing) this._audio.volume = this._vol(); },
  info(){
    const id = this.themeId || STORE.settings.theme;
    const t = (typeof MEDIA_BGM !== 'undefined') ? MEDIA_BGM[id] : null;
    return t ? (t.name + ' · ' + t.by) : '';
  }
};

/* —— 月度净资产快照 —— */
function snapshotNow(){
  const m = monthStr();
  const nw = totalAssetsNow().total;
  const one = STORE.snapshots.find(s => s.month === m);
  if (one) one.netWorth = Math.round(nw * 100) / 100;
  else STORE.snapshots.push({month:m, netWorth: Math.round(nw * 100) / 100});
}

/* —— 每日价格快照（K 线本地累积源） —— */
function snapshotPrice(){
  const d = todayStr();
  const g = gramPrice(), u = usdtPrice();
  const one = STORE.priceHistory.find(p => p.date === d);
  if (one){ one.goldGram = g; one.usdt = u; }
  else STORE.priceHistory.push({date:d, goldGram:g, usdt:u});
  if (STORE.priceHistory.length > 400) STORE.priceHistory = STORE.priceHistory.slice(-400);
}

/* —— 砖块按住尘埃：给所有主要按钮挂上（委托监听） —— */
function bindBrickDust(){
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn, .ckey, .qbtn, .nav-btn, .wage-sign, .theme-card');
    if (b){ DuneFX.brickDust(e.clientX, e.clientY, 4); }
  }, {passive:true});
}

/* —— 启动 —— */
window.addEventListener('DOMContentLoaded', () => {
  DuneFX.start();
  boot();
  bindBrickDust();
  /* 首次手势：唤醒音效上下文 + 恢复因 autoplay 策略被拦的 BGM */
  const wakeOnce = () => { DuneSFX.wake(); DuneBGM.resume(); window.removeEventListener('pointerdown', wakeOnce); window.removeEventListener('keydown', wakeOnce); };
  window.addEventListener('pointerdown', wakeOnce, {passive:true});
  window.addEventListener('keydown', wakeOnce);
});
const _enterAppOld = enterApp;
enterApp = async function(){
  await _enterAppOld();
  DuneFX.setMode('app');
  snapshotNow();
  snapshotPrice();
  save();
  DuneBGM.start(STORE.settings.theme);
  refreshBgmBtn();
};
