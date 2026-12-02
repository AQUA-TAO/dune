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
        case 'leaf':     // 枫叶：五裂叶形
          c2.fillStyle = `rgba(200,70,45,${al})`;
          c2.beginPath();
          c2.moveTo(x, y - s*1.2);
          c2.lineTo(x + s*.5, y - s*.3); c2.lineTo(x + s*1.1, y - s*.5);
          c2.lineTo(x + s*.6, y + s*.2); c2.lineTo(x + s*.9, y + s*.8);
          c2.lineTo(x, y + s*.3); c2.lineTo(x - s*.9, y + s*.8);
          c2.lineTo(x - s*.6, y + s*.2); c2.lineTo(x - s*1.1, y - s*.5);
          c2.lineTo(x - s*.5, y - s*.3); c2.closePath(); c2.fill();
          c2.strokeStyle = `rgba(120,30,15,${al*.6})`; c2.lineWidth = 1; c2.stroke();
          c2.strokeStyle = `rgba(120,30,15,${al*.4})`; c2.beginPath();
          c2.moveTo(x, y - s*1.2); c2.lineTo(x, y + s*.3); c2.stroke();
          break;
        case 'iris':     // 鸢尾花：三瓣花
          c2.fillStyle = `rgba(120,80,180,${al})`;
          c2.beginPath(); c2.ellipse(x, y - s*.3, s*.5, s*.8, 0, 0, 6.283); c2.fill();
          c2.fillStyle = `rgba(160,110,210,${al})`;
          c2.beginPath(); c2.ellipse(x - s*.5, y, s*.4, s*.6, -0.4, 0, 6.283); c2.fill();
          c2.beginPath(); c2.ellipse(x + s*.5, y, s*.4, s*.6, 0.4, 0, 6.283); c2.fill();
          c2.fillStyle = `rgba(220,180,240,${al*.8})`;
          c2.beginPath(); c2.arc(x, y, s*.25, 0, 6.283); c2.fill();
          c2.fillStyle = `rgba(255,220,100,${al})`;
          c2.beginPath(); c2.arc(x, y, s*.12, 0, 6.283); c2.fill();
          break;
        default: c2.fillStyle = `rgba(232,176,75,${al})`; c2.fillRect(x - g(s/2), y - g(s/2), s, s);
      }
    };
    const PARTICLES = { starry:'star', dawn:'sand', oasis:'drop', ember:'flame', greatwall:'leaf', pyramid:'pyramid', louvre:'iris', petersburg:'snow' };
    const kindOf = () => PARTICLES[themeId()] || 'sand';
    /* —— v3.4 等距 2.5D 沙塔：菱形基座 + 阶梯分层 + 暖沙三面色 + 沙砾颗粒 + 远景剪影 —— */
    /* —— v3.4.1 全分辨率等距 2.5D 沙塔：硬边轮廓 + 三面色 + 2px 沙砾块 —— */
    /* ============ v3.5 沙塔 · 8 主题专属建筑结构 ============
       starry=小火箭 / dawn=沙丘 / oasis=仙人掌 / ember=火山口
       greatwall=烽火台 / pyramid=金字塔 / louvre=埃菲尔铁塔 / petersburg=圣彼得堡模型
       每主题独立等距绘制函数，随净资产长高，像素硬边风格 */
    const buildStatic = (W, H, cx, baseY, h, nw) => {
      const oc = document.createElement('canvas');
      oc.width = Math.max(2, Math.round(W * dpr)); oc.height = Math.max(2, Math.round(H * dpr));
      const c2 = oc.getContext('2d');
      c2.setTransform(dpr, 0, 0, dpr, 0, 0);
      c2.imageSmoothingEnabled = false;
      const cx2 = cx, by2 = baseY;
      const BW = Math.max(40, W * .28);
      const th = themeId();
      const accent = (() => { try { return getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#e8b04b'; } catch(e){ return '#e8b04b'; } })();
      const LINE = 'rgba(50,36,22,.85)';
      /* 通用地面菱形基座 */
      const drawBase = () => {
        c2.fillStyle = '#b7a68e';
        c2.beginPath(); c2.moveTo(cx2, by2 - BW * .75); c2.lineTo(cx2 + BW * 1.5, by2);
        c2.lineTo(cx2, by2 + BW * .75); c2.lineTo(cx2 - BW * 1.5, by2); c2.closePath(); c2.fill();
        c2.strokeStyle = LINE; c2.lineWidth = 2; c2.stroke();
        for (let i = 0; i < 30; i++){ const a = Math.random() * 6.283, r = Math.random() * BW * 1.3;
          c2.fillStyle = Math.random() < .5 ? 'rgba(120,95,60,.3)' : 'rgba(255,240,210,.35)';
          c2.fillRect(Math.round(cx2 + Math.cos(a) * r), Math.round(by2 + Math.sin(a) * r * .5), 2, 2); }
        // 地面阴影（增强立体感）
        c2.fillStyle = 'rgba(40,28,15,.25)';
        c2.beginPath(); c2.ellipse(cx2, by2 + 3, BW * .9, BW * .25, 0, 0, 6.283); c2.fill();
      };
      /* 通用标签 */
      const drawLabel = (topY) => {
        c2.font = 'bold 10px DunePix, monospace';
        c2.fillStyle = 'rgba(90,70,40,.95)'; c2.textAlign = 'center';
        c2.fillText('塔高 ' + fmt(nw) + ' 元', cx2, Math.round(topY - 14));
      };
      /* ===== 1. 小火箭（starry） ===== */
      const drawRocket = (h) => {
        drawBase();
        const bw2 = Math.max(18, W * .12), bh = h * .78, topY = by2 - bh;
        // 火焰
        c2.fillStyle = 'rgba(255,140,40,.7)';
        c2.beginPath(); c2.moveTo(cx2 - bw2*.35, by2); c2.lineTo(cx2, by2 + bh*.18);
        c2.lineTo(cx2 + bw2*.35, by2); c2.closePath(); c2.fill();
        c2.fillStyle = 'rgba(255,220,80,.6)';
        c2.beginPath(); c2.moveTo(cx2 - bw2*.2, by2); c2.lineTo(cx2, by2 + bh*.1);
        c2.lineTo(cx2 + bw2*.2, by2); c2.closePath(); c2.fill();
        // 尾翼
        c2.fillStyle = '#c0c8d0';
        c2.beginPath(); c2.moveTo(cx2 - bw2*.5, by2); c2.lineTo(cx2 - bw2*.5, by2 - bh*.15);
        c2.lineTo(cx2 - bw2*.15, by2 - bh*.12); c2.closePath(); c2.fill();
        c2.strokeStyle = LINE; c2.lineWidth = 1.5; c2.stroke();
        c2.beginPath(); c2.moveTo(cx2 + bw2*.5, by2); c2.lineTo(cx2 + bw2*.5, by2 - bh*.15);
        c2.lineTo(cx2 + bw2*.15, by2 - bh*.12); c2.closePath(); c2.fill(); c2.stroke();
        // 主体
        c2.fillStyle = '#e8eef5';
        c2.fillRect(cx2 - bw2*.5, topY + bh*.12, bw2, bh*.88);
        c2.strokeStyle = LINE; c2.lineWidth = 2; c2.strokeRect(cx2 - bw2*.5, topY + bh*.12, bw2, bh*.88);
        c2.fillStyle = '#c0c8d0'; c2.fillRect(cx2, topY + bh*.12, bw2*.5, bh*.88);
        // 窗户
        c2.fillStyle = '#4cc9f0';
        c2.beginPath(); c2.arc(cx2, topY + bh*.3, bw2*.18, 0, 6.283); c2.fill();
        c2.strokeStyle = LINE; c2.lineWidth = 1.5; c2.stroke();
        c2.fillStyle = 'rgba(255,255,255,.5)'; c2.fillRect(cx2 - bw2*.1, topY + bh*.27, bw2*.08, bw2*.08);
        // 头锥
        c2.fillStyle = '#e8b04b';
        c2.beginPath(); c2.moveTo(cx2, topY); c2.lineTo(cx2 + bw2*.5, topY + bh*.12);
        c2.lineTo(cx2 - bw2*.5, topY + bh*.12); c2.closePath(); c2.fill();
        c2.strokeStyle = LINE; c2.lineWidth = 2; c2.stroke();
        // 条纹
        c2.fillStyle = accent; c2.fillRect(cx2 - bw2*.5, topY + bh*.55, bw2, 3);
        drawLabel(topY);
      };
      /* ===== 2. 沙丘（dawn） ===== */
      const drawDune = (h) => {
        drawBase();
        const dw = BW * 1.4, dh = h * .65;
        // 主沙丘（平滑曲线）
        c2.fillStyle = '#d4b585';
        c2.beginPath(); c2.moveTo(cx2 - dw*.5, by2);
        c2.quadraticCurveTo(cx2 - dw*.25, by2 - dh*.85, cx2, by2 - dh);
        c2.quadraticCurveTo(cx2 + dw*.25, by2 - dh*.85, cx2 + dw*.5, by2);
        c2.closePath(); c2.fill();
        // 阴影面
        c2.fillStyle = '#a8916e';
        c2.beginPath(); c2.moveTo(cx2, by2 - dh);
        c2.quadraticCurveTo(cx2 + dw*.25, by2 - dh*.85, cx2 + dw*.5, by2);
        c2.lineTo(cx2, by2); c2.closePath(); c2.fill();
        // 高光
        c2.fillStyle = 'rgba(255,243,215,.4)';
        c2.beginPath(); c2.moveTo(cx2 - dw*.15, by2 - dh*.85);
        c2.quadraticCurveTo(cx2, by2 - dh*.95, cx2 + dw*.05, by2 - dh*.7);
        c2.quadraticCurveTo(cx2 - dw*.1, by2 - dh*.6, cx2 - dw*.15, by2 - dh*.85);
        c2.closePath(); c2.fill();
        // 沙纹
        c2.strokeStyle = 'rgba(120,95,60,.25)'; c2.lineWidth = 1.5;
        for (let i = 0; i < 4; i++){
          const yy = by2 - dh * (.2 + i * .15);
          c2.beginPath(); c2.moveTo(cx2 - dw*.35 + i*5, yy);
          c2.quadraticCurveTo(cx2, yy - 4, cx2 + dw*.35 - i*5, yy); c2.stroke();
        }
        // 远处小沙丘
        c2.globalAlpha = .5;
        c2.fillStyle = '#c4a87e';
        c2.beginPath(); c2.moveTo(cx2 - BW*1.1, by2);
        c2.quadraticCurveTo(cx2 - BW*.85, by2 - dh*.4, cx2 - BW*.6, by2);
        c2.closePath(); c2.fill();
        c2.globalAlpha = 1;
        drawLabel(by2 - dh);
      };
      /* ===== 3. 仙人掌（oasis） ===== */
      const drawCactus = (h) => {
        drawBase();
        const tw = Math.max(14, W * .1), th2 = h * .82, topY = by2 - th2;
        // 花盆
        c2.fillStyle = '#a06a3a';
        c2.fillRect(cx2 - tw*.7, by2 - tw*.3, tw*1.4, tw*.3);
        c2.strokeStyle = LINE; c2.lineWidth = 1.5; c2.strokeRect(cx2 - tw*.7, by2 - tw*.3, tw*1.4, tw*.3);
        // 主茎
        c2.fillStyle = '#4a9a5a';
        c2.beginPath();
        c2.roundRect ? c2.roundRect(cx2 - tw*.3, topY, tw*.6, th2, tw*.15) :
          c2.rect(cx2 - tw*.3, topY, tw*.6, th2);
        c2.fill(); c2.strokeStyle = LINE; c2.lineWidth = 2; c2.stroke();
        // 左臂
        c2.fillStyle = '#4a9a5a';
        c2.fillRect(cx2 - tw*.65, topY + th2*.25, tw*.35, tw*.3);
        c2.fillRect(cx2 - tw*.65, topY + th2*.25, tw*.15, th2*.25);
        c2.strokeStyle = LINE; c2.lineWidth = 1.5;
        c2.strokeRect(cx2 - tw*.65, topY + th2*.25, tw*.35, tw*.3);
        c2.strokeRect(cx2 - tw*.65, topY + th2*.25, tw*.15, th2*.25);
        // 右臂
        c2.fillRect(cx2 + tw*.3, topY + th2*.4, tw*.35, tw*.3);
        c2.fillRect(cx2 + tw*.5, topY + th2*.4, tw*.15, th2*.2);
        c2.strokeRect(cx2 + tw*.3, topY + th2*.4, tw*.35, tw*.3);
        c2.strokeRect(cx2 + tw*.5, topY + th2*.4, tw*.15, th2*.2);
        // 暗面
        c2.fillStyle = '#3a7a4a'; c2.fillRect(cx2, topY, tw*.3, th2);
        // 刺
        c2.fillStyle = 'rgba(255,255,200,.6)';
        for (let i = 0; i < 12; i++){
          const yy = topY + 6 + Math.random() * (th2 - 12);
          c2.fillRect(cx2 - tw*.3 + Math.random()*2, yy, 1, 3);
          c2.fillRect(cx2 + tw*.15 + Math.random()*2, yy, 1, 3);
        }
        // 花
        c2.fillStyle = '#e85878';
        c2.beginPath(); c2.arc(cx2, topY - 2, tw*.15, 0, 6.283); c2.fill();
        c2.fillStyle = '#ffd0d8'; c2.beginPath(); c2.arc(cx2 - 1, topY - 3, tw*.06, 0, 6.283); c2.fill();
        drawLabel(topY);
      };
      /* ===== 4. 火山口（ember） ===== */
      const drawVolcano = (h) => {
        drawBase();
        const vw = BW * 1.1, vh = h * .75, topY = by2 - vh;
        // 火山体
        c2.fillStyle = '#5a4030';
        c2.beginPath(); c2.moveTo(cx2 - vw*.5, by2); c2.lineTo(cx2 - vw*.12, topY);
        c2.lineTo(cx2 + vw*.12, topY); c2.lineTo(cx2 + vw*.5, by2); c2.closePath(); c2.fill();
        c2.strokeStyle = LINE; c2.lineWidth = 2; c2.stroke();
        // 暗面
        c2.fillStyle = '#3a2820';
        c2.beginPath(); c2.moveTo(cx2, topY); c2.lineTo(cx2 + vw*.12, topY);
        c2.lineTo(cx2 + vw*.5, by2); c2.lineTo(cx2, by2); c2.closePath(); c2.fill();
        // 岩浆裂缝
        c2.strokeStyle = 'rgba(255,100,30,.6)'; c2.lineWidth = 2;
        c2.beginPath(); c2.moveTo(cx2 - vw*.3, by2 - vh*.3);
        c2.lineTo(cx2 - vw*.15, by2 - vh*.5); c2.lineTo(cx2 - vw*.05, by2 - vh*.65);
        c2.stroke();
        c2.beginPath(); c2.moveTo(cx2 + vw*.2, by2 - vh*.4);
        c2.lineTo(cx2 + vw*.1, by2 - vh*.55); c2.stroke();
        // 火山口
        c2.fillStyle = '#1a0a05';
        c2.beginPath(); c2.ellipse(cx2, topY, vw*.12, vw*.04, 0, 0, 6.283); c2.fill();
        // 岩浆光
        c2.fillStyle = 'rgba(255,120,30,.8)';
        c2.beginPath(); c2.ellipse(cx2, topY, vw*.1, vw*.03, 0, 0, 6.283); c2.fill();
        c2.fillStyle = 'rgba(255,200,80,.6)';
        c2.beginPath(); c2.ellipse(cx2, topY - 1, vw*.06, vw*.02, 0, 0, 6.283); c2.fill();
        // 烟
        c2.globalAlpha = .35;
        c2.fillStyle = '#888';
        for (let i = 0; i < 5; i++){
          const sy = topY - 6 - i * 7, sr = 4 + i * 2;
          c2.beginPath(); c2.arc(cx2 + Math.sin(i)*3, sy, sr, 0, 6.283); c2.fill();
        }
        c2.globalAlpha = 1;
        drawLabel(topY - 20);
      };
      /* ===== 5. 烽火台（greatwall） ===== */
      const drawBeacon = (h) => {
        drawBase();
        const tw = Math.max(22, W * .16), floors = Math.max(2, Math.min(5, Math.round(h / (H * .12))));
        const fh = h * .82 / floors, topY = by2 - floors * fh;
        let yB = by2;
        for (let i = 0; i < floors; i++){
          const yT = yB - fh, Wi = tw * (1 - i * .05);
          // 墙体
          c2.fillStyle = '#b8654a';
          c2.fillRect(cx2 - Wi*.5, yT, Wi, fh);
          c2.strokeStyle = LINE; c2.lineWidth = 2; c2.strokeRect(cx2 - Wi*.5, yT, Wi, fh);
          // 砖纹
          c2.strokeStyle = 'rgba(100,75,45,.3)'; c2.lineWidth = 1;
          for (let r = 0; r < 3; r++){
            const yy = yT + (r + .5) * fh / 3;
            c2.beginPath(); c2.moveTo(cx2 - Wi*.5, yy); c2.lineTo(cx2 + Wi*.5, yy); c2.stroke();
          }
          // 窗口
          if (i < floors - 1){
            c2.fillStyle = '#3a2a18';
            c2.fillRect(cx2 - Wi*.12, yT + fh*.25, Wi*.24, fh*.3);
            c2.strokeStyle = LINE; c2.lineWidth = 1; c2.strokeRect(cx2 - Wi*.12, yT + fh*.25, Wi*.24, fh*.3);
          }
          // 屋檐（中式飞檐）
          if (i < floors - 1 || true){
            c2.fillStyle = '#5a2010';
            c2.beginPath(); c2.moveTo(cx2 - Wi*.8, yT);
            c2.lineTo(cx2 - Wi*.5, yT - fh*.25); c2.lineTo(cx2 + Wi*.5, yT - fh*.25);
            c2.lineTo(cx2 + Wi*.8, yT); c2.closePath(); c2.fill();
            // 翘角
            c2.fillStyle = '#5a2010';
            c2.beginPath(); c2.moveTo(cx2 - Wi*.8, yT); c2.lineTo(cx2 - Wi*.85, yT - fh*.3);
            c2.lineTo(cx2 - Wi*.75, yT - fh*.25); c2.closePath(); c2.fill();
            c2.beginPath(); c2.moveTo(cx2 + Wi*.8, yT); c2.lineTo(cx2 + Wi*.85, yT - fh*.3);
            c2.lineTo(cx2 + Wi*.75, yT - fh*.25); c2.closePath(); c2.fill();
            c2.strokeStyle = LINE; c2.lineWidth = 1.5; c2.stroke();
            // 瓦楞
            c2.strokeStyle = 'rgba(60,20,10,.4)'; c2.lineWidth = 1;
            for (let v = -2; v <= 2; v++){
              c2.beginPath(); c2.moveTo(cx2 + v * Wi*.12, yT - fh*.12);
              c2.lineTo(cx2 + v * Wi*.12, yT); c2.stroke();
            }
          }
          yB = yT - fh*.12;
        }
        // 顶上火光
        c2.fillStyle = 'rgba(255,160,40,.7)';
        c2.beginPath(); c2.arc(cx2, topY - fh*.12 - 4, 4, 0, 6.283); c2.fill();
        c2.fillStyle = 'rgba(255,220,100,.5)';
        c2.beginPath(); c2.arc(cx2, topY - fh*.12 - 5, 2, 0, 6.283); c2.fill();
        drawLabel(topY - fh*.12);
      };
      /* ===== 6. 金字塔（pyramid） ===== */
      const drawPyramid = (h) => {
        drawBase();
        const pw = BW * 1.2, ph = h * .8, topY = by2 - ph;
        // 左面
        c2.fillStyle = '#d4a85a';
        c2.beginPath(); c2.moveTo(cx2, topY); c2.lineTo(cx2 - pw*.5, by2);
        c2.lineTo(cx2, by2); c2.closePath(); c2.fill();
        c2.strokeStyle = LINE; c2.lineWidth = 2; c2.stroke();
        // 右面
        c2.fillStyle = '#a87a30';
        c2.beginPath(); c2.moveTo(cx2, topY); c2.lineTo(cx2 + pw*.5, by2);
        c2.lineTo(cx2, by2); c2.closePath(); c2.fill(); c2.stroke();
        // 砖纹（横线）
        c2.strokeStyle = 'rgba(100,70,30,.3)'; c2.lineWidth = 1;
        for (let i = 1; i < 6; i++){
          const yy = topY + (ph * i / 6);
          const ww = pw * (i / 6) * .5;
          c2.beginPath(); c2.moveTo(cx2 - ww, yy); c2.lineTo(cx2 + ww, yy); c2.stroke();
        }
        // 砖缝（竖线交错）
        for (let i = 1; i < 6; i++){
          const yy = topY + (ph * i / 6);
          const ww = pw * (i / 6) * .5;
          c2.beginPath(); c2.moveTo(cx2, yy); c2.lineTo(cx2 + ww * .5, yy + ph/12); c2.stroke();
        }
        // 顶部光
        c2.fillStyle = 'rgba(255,240,200,.5)';
        c2.beginPath(); c2.moveTo(cx2, topY); c2.lineTo(cx2 - 4, topY + 6);
        c2.lineTo(cx2 + 4, topY + 6); c2.closePath(); c2.fill();
        drawLabel(topY);
      };
      /* ===== 7. 埃菲尔铁塔（louvre）· 剪影版 ===== */
      const drawEiffel = (h) => {
        drawBase();
        const ew = Math.max(30, W * .22), eh = h * .9, topY = by2 - eh;
        // 宽底梯形（四腿合一的剪影）
        c2.fillStyle = '#7a5a2a';
        c2.beginPath();
        c2.moveTo(cx2 - ew*.5, by2);
        c2.lineTo(cx2 - ew*.12, topY + eh*.35);
        c2.lineTo(cx2 + ew*.12, topY + eh*.35);
        c2.lineTo(cx2 + ew*.5, by2);
        c2.closePath(); c2.fill();
        c2.strokeStyle = LINE; c2.lineWidth = 2; c2.stroke();
        // 暗面
        c2.fillStyle = '#5a3a1a';
        c2.beginPath();
        c2.moveTo(cx2, topY + eh*.35);
        c2.lineTo(cx2 + ew*.12, topY + eh*.35);
        c2.lineTo(cx2 + ew*.5, by2);
        c2.lineTo(cx2, by2);
        c2.closePath(); c2.fill();
        // 交叉网格
        c2.strokeStyle = 'rgba(200,170,120,.5)'; c2.lineWidth = 1.5;
        for (let i = 0; i < 4; i++){
          const yy = by2 - eh * (.08 + i * .12);
          const ww = ew * (.42 - i * .07);
          c2.beginPath(); c2.moveTo(cx2 - ww, yy); c2.lineTo(cx2 + ww, yy); c2.stroke();
          c2.beginPath(); c2.moveTo(cx2 - ww, yy); c2.lineTo(cx2 + ww, yy + eh*.06); c2.stroke();
          c2.beginPath(); c2.moveTo(cx2 + ww, yy); c2.lineTo(cx2 - ww, yy + eh*.06); c2.stroke();
        }
        // 平台
        c2.fillStyle = '#6a4a2a';
        c2.fillRect(cx2 - ew*.14, topY + eh*.35, ew*.28, 4);
        c2.fillRect(cx2 - ew*.28, topY + eh*.6, ew*.56, 4);
        c2.strokeStyle = LINE; c2.lineWidth = 1;
        c2.strokeRect(cx2 - ew*.14, topY + eh*.35, ew*.28, 4);
        c2.strokeRect(cx2 - ew*.28, topY + eh*.6, ew*.56, 4);
        // 塔身收窄段
        c2.fillStyle = '#8a6a3a';
        c2.fillRect(cx2 - ew*.1, topY + eh*.35, ew*.2, eh*.65);
        c2.strokeStyle = LINE; c2.lineWidth = 1.5; c2.strokeRect(cx2 - ew*.1, topY + eh*.35, ew*.2, eh*.65);
        // 天线
        c2.strokeStyle = '#6a4a2a'; c2.lineWidth = 3;
        c2.beginPath(); c2.moveTo(cx2, topY + eh*.35); c2.lineTo(cx2, topY); c2.stroke();
        // 灯
        c2.fillStyle = accent;
        c2.beginPath(); c2.arc(cx2, topY, 4, 0, 6.283); c2.fill();
        drawLabel(topY);
      };
      /* ===== 8. 圣彼得堡模型（petersburg） ===== */
      const drawPetersburg = (h) => {
        drawBase();
        const bw2 = Math.max(28, W * .2), bh = h * .7, topY = by2 - bh;
        // 主体
        c2.fillStyle = '#4a7a9a';
        c2.fillRect(cx2 - bw2*.5, topY + bh*.3, bw2, bh*.7);
        c2.strokeStyle = LINE; c2.lineWidth = 2; c2.strokeRect(cx2 - bw2*.5, topY + bh*.3, bw2, bh*.7);
        // 柱廊
        c2.fillStyle = '#e8eef5';
        c2.fillRect(cx2 - bw2*.5, topY + bh*.45, bw2, bh*.1);
        for (let i = 0; i < 5; i++){
          const px = cx2 - bw2*.4 + i * bw2*.2;
          c2.fillStyle = '#d0d8e0';
          c2.fillRect(px - 2, topY + bh*.3, 4, bh*.15);
          c2.strokeStyle = LINE; c2.lineWidth = 1; c2.strokeRect(px - 2, topY + bh*.3, 4, bh*.15);
        }
        // 屋顶（三角形山花）
        c2.fillStyle = '#4a7a9a';
        c2.beginPath(); c2.moveTo(cx2, topY + bh*.15); c2.lineTo(cx2 + bw2*.5, topY + bh*.3);
        c2.lineTo(cx2 - bw2*.5, topY + bh*.3); c2.closePath(); c2.fill();
        c2.strokeStyle = LINE; c2.lineWidth = 2; c2.stroke();
        // 窗户
        c2.fillStyle = '#3a5a7a';
        for (let i = 0; i < 4; i++){
          const wx = cx2 - bw2*.35 + i * bw2*.22;
          c2.fillRect(wx, topY + bh*.55, bw2*.12, bh*.12);
        }
        // 洋葱顶
        c2.fillStyle = '#4cc9f0';
        // 洋葱顶（圆形穹顶 + 尖顶）
        c2.fillStyle = '#4cc9f0';
        c2.beginPath(); c2.arc(cx2, topY + bh*.05, bw2*.15, 0, 6.283); c2.fill();
        c2.strokeStyle = LINE; c2.lineWidth = 2; c2.stroke();
        // 尖顶
        c2.fillStyle = '#4cc9f0';
        c2.beginPath(); c2.moveTo(cx2, topY - bh*.12);
        c2.lineTo(cx2 - bw2*.06, topY + bh*.02);
        c2.lineTo(cx2 + bw2*.06, topY + bh*.02);
        c2.closePath(); c2.fill(); c2.stroke();
        // 十字
        c2.strokeStyle = accent; c2.lineWidth = 2;
        c2.beginPath(); c2.moveTo(cx2, topY - bh*.08); c2.lineTo(cx2, topY - bh*.14);
        c2.moveTo(cx2 - 3, topY - bh*.11); c2.lineTo(cx2 + 3, topY - bh*.11); c2.stroke();
        // 两侧小穹顶
        c2.fillStyle = '#4cc9f0';
        c2.beginPath(); c2.ellipse(cx2 - bw2*.4, topY + bh*.28, bw2*.06, bh*.04, 0, 0, 6.283); c2.fill();
        c2.beginPath(); c2.ellipse(cx2 + bw2*.4, topY + bh*.28, bw2*.06, bh*.04, 0, 0, 6.283); c2.fill();
        drawLabel(topY - bh*.14);
      };
      /* —— 分发 —— */
      switch (th){
        case 'starry': drawRocket(h); break;
        case 'dawn': drawDune(h); break;
        case 'oasis': drawCactus(h); break;
        case 'ember': drawVolcano(h); break;
        case 'greatwall': drawBeacon(h); break;
        case 'pyramid': drawPyramid(h); break;
        case 'louvre': drawEiffel(h); break;
        case 'petersburg': drawPetersburg(h); break;
        default: drawRocket(h);
      }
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
          for (let i = 0; i < 14; i++){                          // 漂浮主题粒子
            const ph = (t / 1400 + i * .35) % 1;
            const px2 = cx + Math.sin(i * 2.7 + ph * 4) * (wBase / 2 + 25);
            const py = topY - 35 + ph * (h + 50);
            drawParticle(ctx, px2, py, 6, kind, (1 - ph) * .9);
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
