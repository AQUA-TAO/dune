/* ============ 沙丘 · p5 特效、声效、BGM 与初始化（v3.0） ============ */

const DuneFX = {
  _raf: null, _mode: 'login', _bg: null,
  start(){ this._bg = document.getElementById('bgCanvas'); this._loop(); },
  stop(){ if (this._raf) cancelAnimationFrame(this._raf); this._raf = null; },
  setMode(m){ this._mode = m; },

  _loop(){
    const cv = this._bg; if (!cv) return;
    const ctx = cv.getContext('2d');
    /* v3.1 性能优化：dpr 上限 1.5（半透明沙粒免高清光栅）、30fps 节流、
       沙丘曲线离屏缓存（每帧只 drawImage，不再重画贝塞尔）、页面隐藏自动暂停 */
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let W = 0, H = 0, parts = [], _dunes = null, _lastT = 0;
    const buildDunes = () => {
      const oc = document.createElement('canvas');
      oc.width = Math.max(2, Math.round(W * dpr)); oc.height = Math.max(2, Math.round(H * dpr));
      const c2 = oc.getContext('2d');
      c2.setTransform(dpr, 0, 0, dpr, 0, 0);
      const gold = [232, 176, 75];
      c2.beginPath(); c2.fillStyle = `rgba(${gold[0]},${gold[1]},${gold[2]},.045)`;
      c2.moveTo(0, H); c2.bezierCurveTo(W*.22, H*.94, W*.4, H*.9, W*.62, H*.965); c2.bezierCurveTo(W*.8, H*.985, W*.9, H*.98, W, H); c2.closePath(); c2.fill();
      c2.beginPath(); c2.fillStyle = `rgba(${gold[0]},${gold[1]},${gold[2]},.03)`;
      c2.moveTo(0, H); c2.bezierCurveTo(W*.3, H*.96, W*.55, H*.92, W, H*.975); c2.lineTo(W, H); c2.closePath(); c2.fill();
      return oc;
    };
    const resize = () => {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      _dunes = buildDunes();
    };
    resize(); window.addEventListener('resize', resize);
    const N = () => this._mode === 'login' ? 48 : 18;
    const spawn = () => {
      for (let i = parts.length; i < N(); i++) parts.push({x:Math.random()*W, y:Math.random()*H, r:.6+Math.random()*1.6, s:.12+Math.random()*.35, a:.14+Math.random()*.3, ph:Math.random()*6.28});
      while (parts.length > N()) parts.pop();
    };
    spawn();
    const tick = (t) => {
      this._raf = requestAnimationFrame(tick);
      if (document.hidden){ _lastT = t; return; }              // 页面不可见：零开销
      if (t - _lastT < 30){ return; }                          // ~30fps 节流（沙粒无需 60fps）
      const dt = Math.max(16, t - _lastT); _lastT = t;
      const col = [232, 176, 75];
      ctx.clearRect(0, 0, W, H);
      if (_dunes) ctx.drawImage(_dunes, 0, 0, W, H);           // 离屏沙丘一次拷贝
      const low = document.body.classList.contains('dune-low-motion');
      const mv = dt / 32;                                       // 帧率无关的位移补偿
      for (const p of parts){
        if (!low){ p.x += p.s * mv; p.y += p.s * .42 * mv;
          if (p.x > W + 4){ p.x = -4; p.y = Math.random()*H; }
          if (p.y > H + 4){ p.y = -4; } }
        const tw = low ? 1 : .55 + .45 * Math.sin(t/900 + p.ph);
        ctx.beginPath();
        ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${(p.a*tw).toFixed(3)})`;
        ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
    };
    this._raf = requestAnimationFrame(tick);
  },

  tower(cv, netWorth){
    if (!cv) return;
    /* v3.1 性能优化：塔身底部静态层离屏缓存（仅在净值/尺寸变化时重画），
       每帧只拷贝静态层 + 画顶灯呼吸与漂浮金粒；24fps 节流 */
    const ctx = cv.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let raf = null, _lastT = 0;
    let _static = null, _staticKey = '';
    const buildStatic = (W, H, cx, baseY, h, nw) => {
      const oc = document.createElement('canvas');
      oc.width = Math.max(2, Math.round(W * dpr)); oc.height = Math.max(2, Math.round(H * dpr));
      const c2 = oc.getContext('2d');
      c2.setTransform(dpr, 0, 0, dpr, 0, 0);
      c2.beginPath();
      const grd = c2.createLinearGradient(0, H*.55, 0, H);
      grd.addColorStop(0, 'rgba(232,176,75,.05)');
      grd.addColorStop(1, 'rgba(232,176,75,.26)');
      c2.fillStyle = grd;
      c2.moveTo(0, H); c2.quadraticCurveTo(cx, H*.44, W, H); c2.closePath(); c2.fill();
      c2.beginPath(); c2.fillStyle = 'rgba(143,124,240,.10)';
      c2.moveTo(0, H); c2.quadraticCurveTo(W*.72, H*.58, W, H); c2.closePath(); c2.fill();
      const layers = 9;
      for (let i = 0; i < layers; i++){
        const f = i / layers;
        const y = baseY - h * f;
        const wBase = Math.max(30, W * .16);
        const w = wBase * (1 - f * .82);
        const hh = h / layers * 1.06;
        const g = c2.createLinearGradient(cx - w, y, cx + w, y);
        g.addColorStop(0, `rgba(232,176,75,${.30 + f*.5})`);
        g.addColorStop(.5, `rgba(243,211,138,${.42 + f*.45})`);
        g.addColorStop(1, `rgba(143,124,240,${.24 + f*.4})`);
        c2.fillStyle = g;
        c2.beginPath();
        c2.moveTo(cx - w/2, y); c2.lineTo(cx + w/2, y);
        c2.lineTo(cx + w/2 * .92, y - hh); c2.lineTo(cx - w/2 * .92, y - hh);
        c2.closePath(); c2.fill();
      }
      c2.font = '600 11px Segoe UI, Microsoft YaHei';
      c2.fillStyle = 'rgba(185,180,200,.9)';
      c2.textAlign = 'center';
      c2.fillText('塔高 ' + fmt(nw) + ' 元', cx, baseY - h - 22);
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
      const low = document.body.classList.contains('dune-low-motion');
      const cx = W/2, baseY = H * .93;
      const nw = Math.max(0, netWorth);
      const hMax = H * .62;
      const h = Math.min(hMax, Math.sqrt(nw) / 158 * hMax);
      const key = W + '_' + h.toFixed(1) + '_' + nw.toFixed(0);
      if (key !== _staticKey){ _static = buildStatic(W, H, cx, baseY, h, nw); _staticKey = key; }
      ctx.clearRect(0, 0, W, H);
      if (_static) ctx.drawImage(_static, 0, 0, W, H);
      const topY = baseY - h;
      const gl = low ? 0.9 : 0.55 + 0.45 * Math.sin(t / 700);
      ctx.beginPath(); ctx.fillStyle = `rgba(255,236,170,${gl})`;
      ctx.arc(cx, topY - 5, 3.6, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.fillStyle = `rgba(255,236,170,${gl * .18})`;
      ctx.arc(cx, topY - 5, 14, 0, 6.283); ctx.fill();
      if (!low && h > 6){
        const wBase = Math.max(30, W * .16);
        for (let i = 0; i < 6; i++){
          const ph = (t / 1400 + i * .57) % 1;
          const px = cx + Math.sin(i * 2.7 + ph * 4) * (wBase / 2 + 18);
          const py = topY - 26 + ph * (h + 30);
          ctx.beginPath(); ctx.fillStyle = `rgba(232,176,75,${(1 - ph) * .55})`;
          ctx.arc(px, py, 1.6, 0, 6.2832); ctx.fill();
        }
      }
    };
    raf = requestAnimationFrame(draw);
  },

  animMoney(el, target){
    if (!el) return;
    if (document.body.classList.contains('dune-low-motion')){ el.textContent = fmt(target); return; }
    const t0 = performance.now(), dur = 850, from = 0;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (target - from) * ease);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  },

  keyPulse(){},
  sandDrop(){
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;z-index:98;width:7px;height:7px;border-radius:50%;background:radial-gradient(circle,#ffe9a8,#e8b04b);pointer-events:none;box-shadow:0 0 12px rgba(232,176,75,.8);left:50%;top:44%;transform:translate(-50%,-50%)';
    document.body.appendChild(d);
    if (d.animate){
      d.animate([{transform:'translate(-50%,-50%) scale(1.6)',opacity:1},{transform:'translate(-48%,150%) scale(.5)',opacity:0}], {duration:640, easing:'cubic-bezier(.5,0,.75,0)'});
      setTimeout(() => d.remove(), 700);
    } else d.remove();
  },
  /* 砖块砌入尘埃：小方片飞溅（按下主要按钮时由 JS 调用） */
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
