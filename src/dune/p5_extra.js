/* ============ 沙丘 · p5 特效、声效与初始化（v2.0） ============ */

const DuneFX = {
  _raf: null, _mode: 'login', _bg: null,
  start(){ this._bg = document.getElementById('bgCanvas'); this._loop(); },
  stop(){ if (this._raf) cancelAnimationFrame(this._raf); this._raf = null; },
  setMode(m){ this._mode = m; },

  /* —— 全局背景：沙雾 + 飞沙（登录页浓、应用内淡） —— */
  _loop(){
    const cv = this._bg; if (!cv) return;
    const ctx = cv.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0, parts = [];
    const resize = () => {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize(); window.addEventListener('resize', resize);
    const N = () => this._mode === 'login' ? 60 : 22;
    const spawn = () => {
      for (let i = parts.length; i < N(); i++) parts.push({x:Math.random()*W, y:Math.random()*H, r:.6+Math.random()*1.6, s:.12+Math.random()*.35, a:.14+Math.random()*.3, ph:Math.random()*6.28});
      while (parts.length > N()) parts.pop();
    };
    spawn();
    // 静态沙丘剪影层（低动效或低调用时只画一次）
    const drawDunes = () => {
      const gold = [232,176,75];
      ctx.beginPath(); ctx.fillStyle = `rgba(${gold[0]},${gold[1]},${gold[2]},.045)`;
      ctx.moveTo(0,H); ctx.bezierCurveTo(W*.22,H*.94, W*.4,H*.9, W*.62,H*.965); ctx.bezierCurveTo(W*.8,H*.985, W*.9,H*.98, W,H); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.fillStyle = `rgba(${gold[0]},${gold[1]},${gold[2]},.03)`;
      ctx.moveTo(0,H); ctx.bezierCurveTo(W*.3,H*.96, W*.55,H*.92, W,H*.975); ctx.lineTo(W,H); ctx.closePath(); ctx.fill();
    };
    const tick = (t) => {
      const col = [232,176,75];
      ctx.clearRect(0, 0, W, H);
      drawDunes();
      const low = document.body.classList.contains('dune-low-motion');
      for (const p of parts){
        if (!low){ p.x += p.s; p.y += p.s * .42;
          if (p.x > W + 4){ p.x = -4; p.y = Math.random()*H; }
          if (p.y > H + 4){ p.y = -4; } }
        const tw = low ? 1 : .55 + .45 * Math.sin(t/900 + p.ph);
        ctx.beginPath();
        ctx.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},${(p.a*tw).toFixed(3)})`;
        ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      this._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
  },

  /* —— 仪表盘沙塔 —— */
  tower(cv, netWorth){
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf = null;
    const draw = (t) => {
      if (!cv.isConnected){ if (raf) cancelAnimationFrame(raf); return; }
      const W = cv.clientWidth, H = cv.clientHeight;
      if (cv.width !== W*dpr || cv.height !== H*dpr){ cv.width = W*dpr; cv.height = H*dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const low = document.body.classList.contains('dune-low-motion');
      const cx = W/2, baseY = H * .93;
      ctx.beginPath();
      const grd = ctx.createLinearGradient(0, H*.55, 0, H);
      grd.addColorStop(0, 'rgba(232,176,75,.05)');
      grd.addColorStop(1, 'rgba(232,176,75,.26)');
      ctx.fillStyle = grd;
      ctx.moveTo(0, H); ctx.quadraticCurveTo(cx, H*.44, W, H); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.fillStyle = 'rgba(143,124,240,.10)';
      ctx.moveTo(0, H); ctx.quadraticCurveTo(W*.72, H*.58, W, H); ctx.closePath(); ctx.fill();
      const nw = Math.max(0, netWorth);
      const hMax = H * .62;
      const h = Math.min(hMax, Math.sqrt(nw) / 158 * hMax);
      const layers = 9;
      for (let i = 0; i < layers; i++){
        const f = i / layers;
        const y = baseY - h * f;
        const wBase = Math.max(30, W * .16);
        const w = wBase * (1 - f * .82);
        const hh = h / layers * 1.06;
        const g = ctx.createLinearGradient(cx - w, y, cx + w, y);
        g.addColorStop(0, `rgba(232,176,75,${.30 + f*.5})`);
        g.addColorStop(.5, `rgba(243,211,138,${.42 + f*.45})`);
        g.addColorStop(1, `rgba(143,124,240,${.24 + f*.4})`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(cx - w/2, y); ctx.lineTo(cx + w/2, y);
        ctx.lineTo(cx + w/2 * .92, y - hh); ctx.lineTo(cx - w/2 * .92, y - hh);
        ctx.closePath(); ctx.fill();
      }
      const topY = baseY - h;
      const gl = low ? 0.9 : 0.55 + 0.45 * Math.sin(t / 700);
      ctx.beginPath(); ctx.fillStyle = `rgba(255,236,170,${gl})`;
      ctx.arc(cx, topY - 5, 3.6, 0, 6.283); ctx.fill();
      ctx.beginPath(); ctx.fillStyle = `rgba(255,236,170,${gl * .18})`;
      ctx.arc(cx, topY - 5, 14, 0, 6.283); ctx.fill();
      ctx.font = '600 11px Segoe UI, Microsoft YaHei';
      ctx.fillStyle = 'rgba(185,180,200,.9)';
      ctx.textAlign = 'center';
      ctx.fillText('塔高 ' + fmt(nw) + ' 元', cx, topY - 22);
      if (!low && h > 6){
        const wBase = Math.max(30, W * .16);
        for (let i = 0; i < 7; i++){
          const ph = (t / 1400 + i * .57) % 1;
          const px = cx + Math.sin(i * 2.7 + ph * 4) * (wBase / 2 + 18);
          const py = topY - 26 + ph * (h + 30);
          ctx.beginPath(); ctx.fillStyle = `rgba(232,176,75,${(1 - ph) * .55})`;
          ctx.arc(px, py, 1.6, 0, 6.283); ctx.fill();
        }
      }
      if (!low) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
  },

  /* —— 数字翻滚 —— */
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

  /* —— 计算器反馈 —— */
  keyPulse(){},
  sandDrop(){
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;z-index:98;width:7px;height:7px;border-radius:50%;background:radial-gradient(circle,#ffe9a8,#e8b04b);pointer-events:none;box-shadow:0 0 12px rgba(232,176,75,.8);left:50%;top:44%;transform:translate(-50%,-50%)';
    document.body.appendChild(d);
    if (d.animate){
      d.animate([{transform:'translate(-50%,-50%) scale(1.6)',opacity:1},{transform:'translate(-48%,150%) scale(.5)',opacity:0}], {duration:640, easing:'cubic-bezier(.5,0,.75,0)'});
      setTimeout(() => d.remove(), 700);
    } else d.remove();
  }
};

/* ================================================================
   沙之声 · DuneSFX（Web Audio 程序化合成，零音频文件）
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

  /* 沙子簌簌落下：短白噪簇 × 多粒（随机音量/时延/滤波频段） */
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

  /* 金币轻响：高频正弦簇（基频+泛音）快速衰减 */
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

  /* 天平吱呀：中频锯齿短促 + 滤波扫频 */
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

  /* 审判落锤：低频闷响 + 尘沙余音 */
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

  /* 沙塔长高仪式：沙落 + 金币叠声 */
  pour(){ this.sand(14); setTimeout(() => this.coin(), 380); },
  /* 入账（记账成功） */
  book(){ this.sand(9); },
  /* 解锁成功：轻沙 */
  unlock(){ this.sand(5); }
};

/* —— 月度净资产快照（供年报曲线） —— */
function snapshotNow(){
  const m = monthStr();
  const nw = totalAssetsNow().total;
  const one = STORE.snapshots.find(s => s.month === m);
  if (one) one.netWorth = Math.round(nw * 100) / 100;
  else STORE.snapshots.push({month:m, netWorth: Math.round(nw * 100) / 100});
}

/* —— 启动 —— */
window.addEventListener('DOMContentLoaded', () => {
  DuneFX.start();
  boot();
  // 声效引擎需要用户手势激活：首次任意点击/按键唤醒
  const wakeOnce = () => { DuneSFX.wake(); window.removeEventListener('pointerdown', wakeOnce); window.removeEventListener('keydown', wakeOnce); };
  window.addEventListener('pointerdown', wakeOnce, {passive:true});
  window.addEventListener('keydown', wakeOnce);
});
const _enterAppOld = enterApp;
enterApp = async function(){
  await _enterAppOld();
  DuneFX.setMode('app');
  snapshotNow();
  save();
};
