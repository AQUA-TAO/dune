/* ============ 沙丘 · p5 特效、声效、BGM 与初始化（v3.0） ============ */

const DuneFX = {
  _raf: null, _mode: 'login', _bg: null,
  start(){ this._bg = document.getElementById('bgCanvas'); this._loop(); },
  stop(){ if (this._raf) cancelAnimationFrame(this._raf); this._raf = null; },
  setMode(m){ this._mode = m; },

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
   沙之乐 · DuneBGM —— 主题背景音乐引擎（Web Audio 程序化作曲）
   每主题一套：音阶 / 节奏 / 音色 / 和弦进行，循环生成不重复细节
   ================================================================ */
const DuneBGM = {
  ctx: null, out: null, timer: null, playing: false, themeId: null,
  _step: 0, _nextT: 0, _bpm: 56,

  shared(){ // 与 DuneSFX 共用 AudioContext
    DuneSFX._init();
    this.ctx = DuneSFX.ctx;
    if (!this.out){
      this.out = this.ctx.createGain();
      this.out.gain.value = 0;
      this.out.connect(DuneSFX.master ? DuneSFX.master : this.ctx.destination);
    }
    return !!this.ctx;
  },

  conf(){ const t = THEMES.find(x => x.id === this.themeId) || THEMES[0]; return t.bgm; },

  start(themeId){
    if (!STORE.settings.bgm) return;
    if (!this.shared()){ return; }
    DuneSFX.wake();
    if (this.playing && this.themeId === themeId) return;
    this.stop(true);
    this.themeId = themeId;
    this.playing = true;
    this._step = 0;
    this._bpm = this.conf().bpm || 56;
    this.out.gain.cancelScheduledValues(this.ctx.currentTime);
    this.out.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    this.out.gain.linearRampToValueAtTime(this._vol(), this.ctx.currentTime + 2.4);
    this._nextT = this.ctx.currentTime + .12;
    this.timer = setInterval(() => this._pump(), 90);
  },
  _vol(){ return (STORE.settings.bgmVol || .35) * (this.conf().vol || 1); },

  stop(quick){
    if (this.timer){ clearInterval(this.timer); this.timer = null; }
    if (!this.playing){ return; }
    this.playing = false;
    try {
      if (this.ctx && this.out && !quick){
        this.out.gain.cancelScheduledValues(this.ctx.currentTime);
        this.out.gain.setValueAtTime(this.out.gain.value, this.ctx.currentTime);
        this.out.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 1.2);
      } else if (this.ctx && this.out){
        this.out.gain.cancelScheduledValues(this.ctx.currentTime);
        this.out.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      }
    } catch(e){}
  },
  setTheme(themeId){ if (this.playing && themeId !== this.themeId){ const v = STORE.settings.bgm; this.stop(true); if (v) setTimeout(() => this.start(themeId), 60); } },
  setVol(){ if (this.playing && this.out){ this.out.gain.cancelScheduledValues(this.ctx.currentTime); this.out.gain.linearRampToValueAtTime(this._vol(), this.ctx.currentTime + .3); } },

  _pump(){
    if (!this.playing || !this.ctx) return;
    const beat = 60 / this._bpm / 2;          // 八分音符
    while (this._nextT < this.ctx.currentTime + .28){
      this._tick16(this._step, this._nextT, beat);
      this._nextT += beat;
      this._step++;
    }
  },

  _tick16(step, t, beat){
    const c = this.conf();
    const scale = c.scale, root = c.root;
    const bar = Math.floor(step / 8) % c.chords.length;   // 每小节8个八分
    const chordDeg = c.chords[bar];
    const chordRoot = root * Math.pow(2, scale[chordDeg % scale.length]/12 - (scale[chordDeg % scale.length] >= 12 ? 0 : 0));
    const inBar = step % 8;
    switch (c.drive){
      case 'guzheng':    this._guzheng(step, t, inBar, scale, root, chordRoot); break;
      case 'harpsichord':this._harpsi(step, t, inBar, scale, root, chordRoot); break;
      case 'drone':      this._drone(step, t, inBar, scale, root, chordRoot, bar); break;
      case 'pad':        this._pad(step, t, inBar, scale, root, chordRoot, bar); break;
      default:           this._folk(step, t, inBar, scale, root, chordRoot); break;
    }
  },

  /* 音色：拨弦（古筝/竖琴质感：泛音簇快衰减） */
  _pluck(freq, t, gain, dur, bright){
    const partials = bright ? [1, 2.01, 3.02, 4.04] : [1, 2.01, 3.01];
    partials.forEach((m, i) => {
      const o = this.ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = freq * m;
      const g = this.ctx.createGain();
      const v = gain / (i + 1.4);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + .004);
      g.gain.exponentialRampToValueAtTime(.0001, t + dur * (1 - i*.16));
      o.connect(g); g.connect(this.out);
      o.start(t); o.stop(t + dur + .05);
    });
  },
  /* 音色：箫/笛（正弦+颤音+气声起音） */
  _flute(freq, t, dur, gain){
    const o = this.ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq*.985, t);
    o.frequency.linearRampToValueAtTime(freq, t + .12);
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 4.6;
    const lg = this.ctx.createGain(); lg.gain.value = freq*.006;
    lfo.connect(lg); lg.connect(o.frequency);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + .16);
    g.gain.setValueAtTime(gain, t + dur - .3);
    g.gain.linearRampToValueAtTime(.0001, t + dur);
    const breath = this.ctx.createBufferSource();
    breath.buffer = DuneSFX._noiseBuf(.2);
    const bf = this.ctx.createBiquadFilter(); bf.type='bandpass'; bf.frequency.value = freq*2;
    const bg = this.ctx.createGain(); bg.gain.setValueAtTime(gain*.06, t); bg.gain.linearRampToValueAtTime(.0001, t+.2);
    o.connect(g); g.connect(this.out);
    breath.connect(bf); bf.connect(bg); bg.connect(this.out);
    o.start(t); o.stop(t + dur + .1); lfo.start(t); lfo.stop(t + dur + .1);
    breath.start(t); breath.stop(t+.2);
  },
  /* 音色：钟/磬（基音+五度泛音长衰减） */
  _bell(freq, t, gain, dur){
    [1, 1.5, 2.76].forEach((m, i) => {
      const o = this.ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = freq * m;
      const g = this.ctx.createGain();
      const v = gain / (i*1.6 + 1);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + .008);
      g.gain.exponentialRampToValueAtTime(.0001, t + dur - i*dur*.2);
      o.connect(g); g.connect(this.out);
      o.start(t); o.stop(t + dur + .1);
    });
  },
  /* 音色：弦 pad（三角波+慢包络+微失谐双振） */
  _padNote(freq, t, dur, gain){
    [0, .35].forEach(det => {
      const o = this.ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = freq * (1 + det*.004);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(gain, t + dur*.3);
      g.gain.linearRampToValueAtTime(.0001, t + dur);
      const lp = this.ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value = Math.min(freq*3, 2400);
      o.connect(lp); lp.connect(g); g.connect(this.out);
      o.start(t); o.stop(t + dur + .1);
    });
  },
  _drum(t, deep){
    const o = this.ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(deep ? 96 : 150, t);
    o.frequency.exponentialRampToValueAtTime(deep ? 42 : 70, t + .18);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(deep ? .34 : .16, t);
    g.gain.exponentialRampToValueAtTime(.0001, t + .3);
    o.connect(g); g.connect(this.out);
    o.start(t); o.stop(t + .34);
  },

  /* —— 长城：五声拨弦 + 箫长音 + 低鼓（国风） —— */
  _guzheng(step, t, inBar, scale, root, chordRoot){
    const melody = [0, 2, 4, 2, 3, 2, 1, 0];
    if (inBar === 0) this._drum(t, true);
    if (inBar === 4 && Math.random() < .5) this._drum(t, false);
    if (inBar % 2 === 0){
      const idx = melody[(step/2|0) % melody.length];
      const deg = scale[idx % scale.length];
      this._pluck(root * Math.pow(2, deg/12) * (Math.random()<.3?2:1), t, .12, 1.4, true);
    }
    if (inBar === 6 && Math.random() < .55){
      const deg = scale[(Math.random()*scale.length)|0];
      this._flute(root * Math.pow(2, deg/12), t, 2.4, .055);
    }
    if (inBar === 0) this._pluck(chordRoot/2, t, .1, 2.2, false);
  },
  /* —— 卢浮宫：大键琴分解和弦 + 装饰音（巴洛克宫廷） —— */
  _harpsi(step, t, inBar, scale, root, chordRoot){
    const arp = [0, 2, 4, 7];
    const idx = arp[step % arp.length];
    const deg = scale[idx % scale.length];
    this._pluck(chordRoot * Math.pow(2, scale[idx % scale.length]/12) * (idx >= scale.length ? 2 : 1), t, .075, .9, true);
    if (inBar === 0) this._pluck(chordRoot/2, t, .09, 1.6, false);
    if (inBar === 7 && Math.random() < .6){
      const orn = scale[(Math.random()*scale.length)|0];
      this._pluck(root * Math.pow(2, orn/12) * 2, t + beat16(0.05), .04, .35, true);
    }
  },
  /* —— 金字塔：drone 低音 + hijaz 音阶拨弦 + 钟 —— */
  _drone(step, t, inBar, scale, root, chordRoot, bar){
    if (inBar === 0 && bar % 2 === 0) this._padNote(chordRoot/4, t, 4.2, .05);
    if (inBar === 0) this._drum(t, true);
    if (inBar === 3 || inBar === 6){
      const idx = (step*7) % scale.length;
      this._pluck(chordRoot * Math.pow(2, scale[idx]/12), t, .08, 1.8, false);
    }
    if (inBar === 4 && Math.random() < .4) this._bell(chordRoot * 2, t, .045, 2.8);
  },
  /* —— 冬宫/星夜：pad 和弦 + 钟点缀 + 稀拨弦 —— */
  _pad(step, t, inBar, scale, root, chordRoot, bar){
    if (inBar === 0){
      [1, Math.pow(2, scale[2]/12), Math.pow(2, scale[4 % scale.length]/12)].forEach(r => {
        this._padNote(chordRoot * r / 2, t, 4.6, .035);
      });
    }
    if (inBar === 2 && Math.random() < .5) this._bell(chordRoot * 2, t, .03, 2.4);
    if (inBar === 5 && Math.random() < .7){
      const deg = scale[(Math.random()*scale.length)|0];
      this._pluck(chordRoot * Math.pow(2, deg/12), t, .06, 1.6, false);
    }
  },
  /* —— 黎明/绿洲：温柔民谣拨弦 —— */
  _folk(step, t, inBar, scale, root, chordRoot){
    const pat = [1, 0, 1, 1, 0, 1, 0, 0];
    if (pat[inBar]){
      const deg = scale[(step*3) % scale.length];
      this._pluck(chordRoot * Math.pow(2, deg/12), t, .085, 1.5, false);
    }
    if (inBar === 0){ this._pluck(chordRoot/2, t, .09, 2.4, false); }
    if (inBar === 7 && Math.random() < .4) this._flute(chordRoot, t, 1.8, .04);
  }
};
function beat16(x){ return x; }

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
    if (b){ DuneFX.brickDust(e.clientX, e.clientY, 6); }
  }, {passive:true});
}

/* —— 启动 —— */
window.addEventListener('DOMContentLoaded', () => {
  DuneFX.start();
  boot();
  bindBrickDust();
  const wakeOnce = () => { DuneSFX.wake(); window.removeEventListener('pointerdown', wakeOnce); window.removeEventListener('keydown', wakeOnce); };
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
