/* ============ 沙丘 · p3 核心：加密 / 登录锁 / 金价 / 路由 ============ */

/* ---------- 1. WebCrypto 加密层 ---------- */
const te = new TextEncoder(), td = new TextDecoder();
const b64 = {enc: u8 => btoa(String.fromCharCode(...u8)), dec: s => Uint8Array.from(atob(s), c => c.charCodeAt(0))};
let KEY = null;   // 会话内内存密钥，锁屏即销毁

async function deriveKey(password, saltB64, iterations){
  const base = await crypto.subtle.importKey('raw', te.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    {name:'PBKDF2', salt: b64.dec(saltB64), iterations: iterations || 310000, hash:'SHA-256'},
    base, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
}
async function encJSON(obj){
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({name:'AES-GCM', iv}, KEY, te.encode(JSON.stringify(obj)));
  return {iv: b64.enc(iv), ct: b64.enc(new Uint8Array(ct))};
}
async function decJSON(box){
  const out = await crypto.subtle.decrypt({name:'AES-GCM', iv: b64.dec(box.iv)}, KEY, b64.dec(box.ct));
  return JSON.parse(td.decode(out));
}

function readVault(){ try { return JSON.parse(localStorage.getItem(DUNE_VAULT_KEY)); } catch(e){ return null; } }

/* ---------- 2. 数据归一化（版本兼容：补齐缺省字段） ---------- */
function normalizeStore(){
  const s = STORE;
  s.meta = s.meta || {}; s.meta.version = DUNE_VERSION;
  s.settings = s.settings || {};
  const def = {theme:'starry', lowMotion:false, autoLockMin:10, quickCats:QUICK_DEFAULT.slice(), goldSource:{auto:true,manualGramCny:825,usdtCny:7.25}, llm:{enabled:false,baseUrl:'',apiKey:'',model:''}};
  for (const k in def){ if (s.settings[k] === undefined) s.settings[k] = def[k]; }
  s.settings.goldSource = Object.assign({auto:true, manualGramCny:825, usdtCny:7.25}, s.settings.goldSource||{});
  s.settings.llm = Object.assign({enabled:false,baseUrl:'',apiKey:'',model:''}, s.settings.llm||{});
  s.ledger = Array.isArray(s.ledger) ? s.ledger : [];
  s.wages  = Array.isArray(s.wages)  ? s.wages  : [];
  s.assets = s.assets || {}; s.assets.accounts = s.assets.accounts||[]; s.assets.gold = s.assets.gold||[]; s.assets.stablecoin = s.assets.stablecoin||[];
  s.budgets = s.budgets || {}; s.envelopes = s.envelopes || {};
  s.judgments = Array.isArray(s.judgments) ? s.judgments : [];
  s.snapshots = Array.isArray(s.snapshots) ? s.snapshots : [];
  s.priceCache = Object.assign({goldGramCny:null, fxUsdCny:null, spotUsdOz:null, usdtCny:null, usdtSrc:'manual', ts:0, src:'manual'}, s.priceCache||{});
  if (!s.meta.createdAt) s.meta.createdAt = new Date().toISOString();
}

/* ---------- 3. 保存（关键操作立即加密落盘，防抖合并高频写入） ---------- */
let _saveTimer = null, _saving = false;
function save(){
  if (!KEY) return;                      // 未解锁不落盘
  clearTimeout(_saveTimer);
  _saveTimer = setTimeout(flushSave, 160);
}
async function flushSave(){
  if (!KEY || _saving) return;
  _saving = true;
  try {
    const vault = readVault(); if (!vault) return;
    vault.data = await encJSON(STORE);
    localStorage.setItem(DUNE_VAULT_KEY, JSON.stringify(vault));
  } catch(e){ console.warn('保存失败', e); toast('数据保存失败，请重试', 'bad'); }
  finally { _saving = false; }
}

/* ---------- 4. 登录 / 锁屏 ---------- */
const loginBody = () => document.getElementById('loginBody');
const loginView = () => document.getElementById('loginView');
const appEl = () => document.getElementById('app');

function boot(){
  normalizeStore();
  document.documentElement.dataset.theme = STORE.settings.theme || 'starry';
  const vault = readVault();
  loginView().hidden = false; appEl().hidden = true;
  if (!vault){ renderSetup(); }
  else { renderUnlock(0); }
  bindGlobal();
  checkForUpdate();
}

/* ============ v3.6 自动更新检查 ============ */
function verGt(a, b){
  const pa = a.split('.').map(Number), pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++){ if ((pa[i]||0) > (pb[i]||0)) return true; if ((pa[i]||0) < (pb[i]||0)) return false; }
  return false;
}
async function checkForUpdate(){
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 4000);
    const r = await fetch('http://127.0.0.1:8730/version', { signal: ctl.signal });
    clearTimeout(t);
    if (!r.ok) return;
    const j = await r.json();
    if (!j.version || !verGt(j.version, DUNE_VERSION)) return;
    confirmModal('发现新版本',
      `当前版本 v${DUNE_VERSION}，GitHub 最新 v${j.version}。<br>是否立即更新？更新后自动刷新页面。`,
      doUpdate, '立即更新');
  } catch(e){}
}
async function doUpdate(){
  try {
    toast('正在下载最新版本…', 'ok');
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 60000);
    const r = await fetch('http://127.0.0.1:8730/update', { signal: ctl.signal });
    clearTimeout(t);
    if (!r.ok){ toast('更新失败：服务返回错误', 'bad'); return; }
    const html = await r.text();
    document.open(); document.write(html); document.close();
  } catch(e){ toast('更新失败：' + e.message, 'bad'); }
}

/* —— 首次设置主密码 —— */
function renderSetup(){
  loginBody().innerHTML = `
  <div class="field"><label>设置主密码（本机唯一钥匙，请牢记）</label>
    <input id="pw1" class="inp" type="password" placeholder="至少 6 位，建议字母+数字" autocomplete="new-password">
    <div class="pwd-strength"><i id="pwBar"></i></div><div class="pwd-meta" id="pwMeta">长度 0 / 至少 6 位</div>
  </div>
  <div class="field"><label>确认密码</label><input id="pw2" class="inp" type="password" placeholder="再输入一次" autocomplete="new-password"></div>
  <div class="field"><label>密码提示（明文存本机，帮你回忆）</label><input id="pwhint" class="inp" placeholder="例如：老习惯那串" maxlength="30"></div>
  <div class="err-tip" id="setupErr"></div>
  <button class="btn primary block" id="setupGo">筑 起 沙 丘</button>`;
  const pw1 = document.getElementById('pw1');
  pw1.addEventListener('input', () => {
    const v = pw1.value; let sc = 0;
    if (v.length >= 6) sc += 34; if (/[a-zA-Z]/.test(v) && /\d/.test(v)) sc += 33; if (v.length >= 10 || /[^a-zA-Z0-9]/.test(v)) sc += 33;
    const bar = document.getElementById('pwBar');
    bar.style.width = sc + '%';
    bar.style.background = sc < 34 ? 'var(--bad)' : sc < 66 ? 'var(--warn)' : 'var(--ok)';
    document.getElementById('pwMeta').textContent = v.length >= 6 ? (sc < 66 ? '强度一般，建议字母+数字' : '强度良好') : ('长度 ' + v.length + ' / 至少 6 位');
  });
  document.getElementById('setupGo').addEventListener('click', async () => {
    const p1 = pw1.value, p2 = document.getElementById('pw2').value;
    const err = document.getElementById('setupErr');
    if (p1.length < 6) return fail(err, pw1, '密码至少 6 位');
    if (p1 !== p2) return fail(err, document.getElementById('pw2'), '两次输入不一致');
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const saltB64 = b64.enc(salt);
    KEY = await deriveKey(p1, saltB64);
    const verifier = await encJSON({magic:'dune-ok'});
    const data = await encJSON(STORE);
    const hint = document.getElementById('pwhint').value.trim();
    localStorage.setItem(DUNE_VAULT_KEY, JSON.stringify({v:1, salt:saltB64, verifier, data, hint}));
    toast('沙丘已筑好，欢迎回家', 'ok');
    enterApp();
  });
  function fail(el, input, msg){ el.textContent = msg; input.closest('.login-card').classList.add('login-shake'); setTimeout(()=>input.closest('.login-card').classList.remove('login-shake'), 420); }
}
function saveHintOnly(h){
  try { const v = readVault(); if (v){ v.hint = h || v.hint || ''; localStorage.setItem(DUNE_VAULT_KEY, JSON.stringify(v)); } } catch(e){}
}

/* —— 日常解锁 —— */
let _failCount = 0;
function renderUnlock(hint){
  const delay = Math.max(0, (_failCount - 3)) * 2;   // 连错 3 次后递增冷却
  const hintHtml = hint || (readVault() && readVault().hint) || '';
  loginBody().innerHTML = `
  <div class="field"><label>输入主密码解锁</label>
    <input id="pw0" class="inp" type="password" placeholder="主密码" autocomplete="current-password">
    ${hintHtml ? `<div class="pwd-meta">提示：${esc(hintHtml)}</div>` : ''}
  </div>
  <div class="err-tip" id="unlockErr"></div>
  <button class="btn primary block" id="unlockGo">解 锁 ${delay ? '（' + delay + ' 秒冷却）' : ''}</button>`;
  const btn = document.getElementById('unlockGo');
  if (delay){ btn.disabled = true; let left = delay; btn.textContent = '解 锁（' + left + ' 秒）';
    const t = setInterval(() => { left--; if (left <= 0){ clearInterval(t); btn.disabled=false; btn.textContent='解 锁'; } else btn.textContent = '解 锁（' + left + ' 秒）'; }, 1000); }
  const go = async () => {
    const pw = document.getElementById('pw0').value;
    try {
      const vault = readVault();
      KEY = await deriveKey(pw, vault.salt);
      const chk = await decJSON(vault.verifier);
      if (chk.magic !== 'dune-ok') throw 0;
      const loaded = await decJSON(vault.data);
      Object.keys(STORE).forEach(k => { if (k in loaded) STORE[k] = loaded[k]; });
      _failCount = 0;
      enterApp();
    } catch(e){
      _failCount++;
      KEY = null;
      const err = document.getElementById('unlockErr');
      err.textContent = '密码不正确' + (_failCount >= 3 ? '（连续错误已启用冷却）' : '');
      document.querySelector('.login-card').classList.add('login-shake');
      setTimeout(()=>document.querySelector('.login-card').classList.remove('login-shake'), 420);
    }
  };
  btn.addEventListener('click', go);
  document.getElementById('pw0').addEventListener('keydown', e => { if (e.key === 'Enter' && !btn.disabled) go(); });
  document.getElementById('pw0').focus();
}

/* —— 进入应用 / 锁定 —— */
async function enterApp(){
  normalizeStore();
  document.documentElement.dataset.theme = STORE.settings.theme;
  applyThemeBg();
  document.body.classList.toggle('dune-low-motion', !!STORE.settings.lowMotion);
  loginView().hidden = true; appEl().hidden = false;
  buildNav();
  go('dash');
  startIdleWatch();
  refreshGold(false);
}

/* —— 主题背景图应用（v3.1：主题切换 → 背景照片 + 主题色纱罩同步变化） —— */
function applyThemeBg(){
  const el = document.getElementById('bgPhoto');
  if (!el) return;
  const t = themeConf();
  const img = window.DuneWorld ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(DuneWorld.background(t.id)) : (t.photo && typeof MEDIA_BG !== 'undefined' && MEDIA_BG[t.id]) || '';
  el.style.backgroundImage = img ? 'url("' + img + '")' : '';
  el.style.setProperty('--bg-veil', t.veil || 'rgba(11,14,23,.74)');
  el.classList.toggle('has-photo', !!img);
}
function lock(){
  KEY = null; clearTimeout(_saveTimer);
  DuneFX._towerScene?.stop(); window.DuneJudgeMotion?.stop();
  stopIdleWatch();
  appEl().hidden = true; loginView().hidden = false;
  document.getElementById('viewRoot').innerHTML = '';
  renderUnlock();
  DuneFX.setMode('login');
}
let _idleT = null;
function startIdleWatch(){
  stopIdleWatch();
  const min = Math.max(1, STORE.settings.autoLockMin || 10);
  _idleT = setInterval(() => {
    const last = window._lastAct || Date.now();
    if (Date.now() - last > min*60000) lock();
  }, 5000);
}
function stopIdleWatch(){ clearInterval(_idleT); _idleT = null; }

/* ---------- 5. 金价链路（小金猪服务器 → 上游 → 手动兜底） ---------- */
function fetchTimeout(url, ms){
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms || 6000);
  return fetch(url, {signal: ctl.signal}).then(r => { clearTimeout(t); return r.json(); });
}
async function refreshGold(verbose){
  const gs = STORE.settings.goldSource;
  const updBadge = (srcTxt, tone) => {
    const p = document.getElementById('goldPriceText'), s = document.getElementById('goldPriceSrc');
    if (!p) return;
    p.textContent = fmt(gramPrice()) + ' 元/克';
    s.textContent = srcTxt;
    const up = document.getElementById('usdtPriceText'), us = document.getElementById('usdtPriceSrc');
    if (up) up.textContent = fmt(usdtPrice());
    if (us) us.textContent = 'USDT' + (STORE.priceCache.usdtSrc === 'fx' ? ' · 实时汇率' : '');
  };
  if (!gs.auto){
    STORE.priceCache.goldGramCny = gs.manualGramCny; STORE.priceCache.src = '手动';
    updBadge('手动基准 · 点击刷新', 'manual'); return {ok:true, src:'manual'};
  }
  let spotUsdOz = null, src = '';
  try {  // ① 上游现货（与小金猪完全同源的数据链路，CORS 全开）
    const j = await fetchTimeout(GOLD_APIS.spot, 6000);
    if (j && j.price){ spotUsdOz = j.price; src = '上游现货'; }
  } catch(e){}
  if (spotUsdOz === null){ try {  // ② 小金猪服务器（无 CORS 头，浏览器直连通常被拦，仅作兑底）
    const j = await fetchTimeout(GOLD_APIS.piggy, 5000);
    if (j && j.spot){ spotUsdOz = j.spot; src = '小金猪服务器'; }
  } catch(e){} }
  let fx = null;
  try {  // ③ 汇率（同时作为 USDT 实时估值：USDT 锚定美元）
    const j = await fetchTimeout(GOLD_APIS.fx, 6000);
    if (j && j.rates && j.rates.CNY){ fx = j.rates.CNY; STORE.priceCache.usdtCny = Math.round(fx*10000)/10000; STORE.priceCache.usdtSrc = 'fx'; }
  } catch(e){}
  if (fx === null) fx = STORE.priceCache.fxUsdCny || 7.24;
  if (spotUsdOz !== null){
    STORE.priceCache.spotUsdOz = spotUsdOz; STORE.priceCache.fxUsdCny = fx; STORE.priceCache.ts = Date.now();
    STORE.priceCache.goldGramCny = Math.round(spotUsdOz*fx/GRAM_PER_OZ*100)/100; STORE.priceCache.src = src;
    save();
    snapshotPrice();
    updBadge(src + ' · ' + new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}), 'auto');
    if (verbose) toast('金价已更新：' + fmt(STORE.priceCache.goldGramCny) + ' 元/克（' + src + '）', 'ok');
    return {ok:true, src};
  }
  STORE.priceCache.goldGramCny = gs.manualGramCny; STORE.priceCache.src = 'manual';
  updBadge('网络不可达 · 手动基准', 'manual');
  if (verbose) toast('自动金价不可达，已用手动基准', 'warn');
  return {ok:false, src:'manual'};
}

/* ---------- 6. 路由与导航 ---------- */
const NAV_ITEMS = [
  {id:'dash',    name:'首页', svg:'<path d="M4 13h5V4H4zM10.5 20h5V4h-5zM17 9h3v11h-3z" fill="currentColor" stroke="none" opacity=".9"/>'},
  {id:'calc',    name:'记一笔', svg:'<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8 7.5h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>'},
  {id:'ledger',  name:'账本', svg:'<path d="M6 3h13a2 2 0 0 1 2 2v16H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM9 8h7M9 12h7M9 16h4" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>'},
  {id:'wage',    name:'工资明细', svg:'<circle cx="12" cy="12" r="9"/><path d="M8.5 15.5 5.5 12.5M15.5 8.5 12 12M12 12 9.5 9.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/><circle cx="12" cy="12" r="2" fill="currentColor"/>'},
  {id:'assets',  name:'资产', svg:'<path d="M4 17h16l-2.5-8h-3L12 3 9.5 9h-3z" fill="currentColor" opacity=".85" stroke="none"/><path d="M4 17h16v3H4z" fill="currentColor" opacity=".55" stroke="none"/>'},
  {id:'budget',  name:'预算', svg:'<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M3 10h18M7.5 15.5h6" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>'},
  {id:'judge',   name:'秤心如意', svg:'<path d="M12 4v16M5 8h14M7 8l-3 6h6zM17 8l-3 6h6z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="12" cy="12" r="0" fill="currentColor"/>'},
  {id:'report',  name:'报表', svg:'<path d="M4 20h16M7 20V10M12 20V4M17 20v-8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/>'},
  {id:'settings',name:'设置', svg:'<circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 2.8v3M12 18.2v3M4.2 7.2l2.6 1.5M17.2 15.3l2.6 1.5M4.2 16.8l2.6-1.5M17.2 8.7l2.6-1.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/>'}
];
let _curView = 'dash';
function buildNav(){
  const nav = document.getElementById('nav');
  nav.innerHTML = NAV_ITEMS.map(n => `
    <button class="nav-btn${n.id===_curView?' on':''}" data-v="${n.id}">
      <svg viewBox="0 0 24 24" fill="none">${n.svg}</svg><span>${n.name}</span>
    </button>`).join('');
  nav.querySelectorAll('.nav-btn').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
}
function go(view){
  if (typeof DuneFX !== 'undefined' && DuneFX._towerScene) { DuneFX._towerScene.stop(); DuneFX._towerScene = null; }
  if (window.DuneJudgeMotion) DuneJudgeMotion.stop();
  _curView = view;
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('on', b.dataset.v === view));
  const meta = NAV_ITEMS.find(n => n.id === view);
  const titleEl = document.getElementById('viewTitle');
  /* v3.3：非首页时顶栏带「⌂ 首页」快捷返回（各页快速回首页） */
  titleEl.innerHTML = (view !== 'dash' ? `<button class="home-back" title="返回首页" aria-label="返回首页">⌂</button>` : '') + `<span>${meta ? meta.name : ''}</span>`;
  const hb = titleEl.querySelector('.home-back');
  if (hb) hb.addEventListener('click', () => go('dash'));
  const root = document.getElementById('viewRoot');
  root.innerHTML = `<article id="v-${view}"></article>`;
  const host = root.firstElementChild;
  const renderers = {dash:renderDash, calc:renderCalc, ledger:renderLedger, wage:renderWage, assets:renderAssets, budget:renderBudget, judge:renderJudge, report:renderReport, settings:renderSettings};
  (renderers[view] || renderDash)(host);
  host.querySelectorAll('.field').forEach((field,i)=>{const label=field.querySelector('label'),input=field.querySelector('input,select,textarea');if(label&&input&&!label.htmlFor){if(!input.id)input.id='field-'+view+'-'+i;label.htmlFor=input.id;}});
  root.scrollTop = 0;
}

/* ---------- 6.5 每日经济要闻（v3.3：代理 → 壳桥 → 内置快照三级） ---------- */
function newsTopic(title){
  if(/巴菲特/.test(title))return 'buffett';
  if(/PMI|采购经理/.test(title))return 'pmi';
  if(/金价|黄金价格|现货黄金/.test(title))return 'gold-price';
  if(/油价|原油价格/.test(title))return 'oil-price';
  if(/降息|加息|利率决议/.test(title))return 'interest-rates';
  return title.replace(/[\s，。！？、：；·—]/g,'');
}
function selectNews(rows){
  const seen=new Set(),topics=new Set();
  return (Array.isArray(rows)?rows:[]).filter(n=>{if(!n||typeof n.t!=='string'||typeof n.url!=='string'||!/^https?:\/\//i.test(n.url))return false;const key=n.t.replace(/[\s，。！？、：；·—]/g,'');if(!key||seen.has(key))return false;seen.add(key);return true;})
    .map(n=>({...n,_s:newsScore(n.t)})).sort((a,b)=>b._s-a._s||(b.ts||0)-(a.ts||0))
    .filter(n=>{const key=newsTopic(n.t);if(topics.has(key))return false;topics.add(key);return true;}).slice(0,5);
}
let _newsPending=null;
async function fetchNews(refresh){
  const key='dune_news_cache_v2';let cache=null;
  try{cache=JSON.parse(localStorage.getItem(key)||'null');}catch(e){}
  if(!refresh&&cache?.live&&Date.now()-cache.fetchedAt<900000&&selectNews(cache.items||[]).length===5)return {...cache,items:selectNews(cache.items)};
  if(_newsPending)return _newsPending;
  _newsPending=(async()=>{
    const parse=j=>{
      if(typeof j==='string')j=JSON.parse(j);
      return selectNews((j?.result?.data||[]).map(x=>({t:(x.title||'').trim(),url:x.url||'',src:'新浪财经',ts:Number(x.ctime||0)*1000})));
    };
    let rows=[];
    const local=/^https?:$/.test(location.protocol)&&['localhost','127.0.0.1'].includes(location.hostname);
    const endpoints=[...new Set([...(local?[location.origin+'/news']:[]),PROXY_BASE+'/news'])];
    for(const endpoint of endpoints){try{rows=parse(await fetchTimeout(endpoint,19000));if(rows.length===5)break;}catch(e){}}
    if(rows.length<5&&typeof DuneBridge!=='undefined'&&DuneBridge.fetchUrl){try{rows=parse(DuneBridge.fetchUrl(SINA_NEWS_URL));}catch(e){}}
    if(rows.length===5){const value={items:rows,live:true,fetchedAt:Date.now()};try{localStorage.setItem(key,JSON.stringify(value));}catch(e){}return value;}
    const old=selectNews(cache?.items||[]);
    return old.length===5?{items:old,live:false,fetchedAt:cache.fetchedAt,cached:true}:{items:selectNews(DEFAULT_NEWS),live:false,fetchedAt:Date.parse('2026-12-02T14:00:00+08:00'),snapshot:true};
  })();
  try{return await _newsPending;}finally{_newsPending=null;}
}

/* ---------- 7. Toast / Modal ---------- */
function toast(msg, tone){
  const t = document.createElement('div');
  t.className = 'toast ' + (tone || '');
  t.textContent = msg;
  document.getElementById('toastRoot').appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, 2600);
}
function openModal(title, bodyHtml, footHtml){
  const root = document.getElementById('modalRoot');
  document.getElementById('modalBox').innerHTML = `
    <div class="modal-head"><b>${title}</b><button class="icon-btn" id="mClose">✕</button></div>
    <div class="m-body">${bodyHtml || ''}</div>
    <div class="m-foot" style="margin-top:18px;display:flex;gap:10px;justify-content:flex-end">${footHtml || ''}</div>`;
  root.classList.add('show');
  document.getElementById('mClose').addEventListener('click', closeModal);
  root.onclick = e => { if (e.target === root) closeModal(); };
  return document.getElementById('modalBox');
}
function closeModal(){ const r = document.getElementById('modalRoot'); r.classList.remove('show'); }
function confirmModal(title, text, onOk, okTxt){
  const m = openModal(title, `<div style="font-size:13.5px;color:var(--ink2);line-height:1.8">${text}</div>`,
    `<button class="btn ghost" id="cNo">再想想</button><button class="btn ${okTxt==='清空'?'danger':'primary'}" id="cOk">${okTxt||'确定'}</button>`);
  m.querySelector('#cNo').addEventListener('click', closeModal);
  m.querySelector('#cOk').addEventListener('click', () => { closeModal(); onOk && onOk(); });
}

/* ---------- 8. 全局事件绑定 ---------- */
function bindGlobal(){
  ['mousemove','keydown','touchstart','wheel'].forEach(ev =>
    window.addEventListener(ev, () => { window._lastAct = Date.now(); }, {passive:true}));
  document.getElementById('lockBtn').addEventListener('click', () => { save(); setTimeout(lock, 60); });
  document.getElementById('exitBtn').addEventListener('click', () => confirmModal('退出沙丘', '退出后需要重新输入密码解锁。<br>数据已加密保存，不会丢失。', () => lock(), '退出'));
  document.getElementById('goldBadge').addEventListener('click', async () => {
    toast('正在取金价与汇率…');
    await refreshGold(true);
    if (_curView === 'dash') go('dash');
    if (_curView === 'judge') go('judge');
    if (_curView === 'assets') go('assets');
  });
  const bgmBtn = document.getElementById('bgmBtn');
  if (bgmBtn) bgmBtn.addEventListener('click', () => {
    STORE.settings.bgm = !STORE.settings.bgm;
    flushSave();
    refreshBgmBtn();
    if (STORE.settings.bgm){ DuneSFX.wake(); DuneBGM.start(STORE.settings.theme); toast('♪ ' + themeConf().arch + ' · ' + themeConf().name, 'ok'); }
    else DuneBGM.stop();
  });
  window.addEventListener('beforeunload', () => { if (KEY){ /* 落盘交给防抖；此处同步强刷一次 */ try{ save(); }catch(e){} } });
}

/* ---------- 9. 备份导入导出 ---------- */
function downloadFile(name, content, mime){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], {type: mime || 'text/plain'}));
  a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 800);
}
function exportVaultJson(){
  const v = readVault();
  if (!v) return toast('尚无可导出的数据', 'warn');
  downloadFile('沙丘加密备份-' + todayStr() + '.json', JSON.stringify(v, null, 2), 'application/json');
  toast('已导出加密备份（无密码不可读）', 'ok');
}
function importVaultFile(file){
  const r = new FileReader();
  r.onload = () => {
    try {
      const j = JSON.parse(r.result);
      if (!j.salt || !j.verifier || !j.data) throw 0;
      confirmModal('导入备份', '将<b>整体替换</b>本机现有加密数据为备份内容，替换后需用备份文件的密码解锁。<br>确定继续？', () => {
        localStorage.setItem(DUNE_VAULT_KEY, JSON.stringify(j));
        lock(); toast('备份已导入，请用该备份的密码解锁', 'ok');
      }, '替换');
    } catch(e){ toast('文件不是有效的沙丘备份', 'bad'); }
  };
  r.readAsText(file);
}
function exportLedgerCsv(){
  const rows = [['日期','类型','分类','金额','备注']];
  STORE.ledger.slice().sort((a,b)=>a.date<b.date?-1:1).forEach(t => rows.push([t.date, t.type==='income'?'收入':'支出', catInfo(t.cat,t.type==='income').name, t.amount, t.note||'']));
  downloadFile('沙丘账本明细-' + todayStr() + '.csv', '\uFEFF' + rows.map(r => r.map(x => '"' + String(x).replace(/"/g,'""') + '"').join(',')).join('\r\n'), 'text/csv');
  toast('已导出明文 CSV（注意保管）', 'ok');
}

/* ---------- 10. 记账/删除等基础操作 ---------- */
function addTx(tx){ STORE.ledger.push(Object.assign({id:uid(), date:todayStr(), src:'manual'}, tx)); save(); DuneFX._towerScene?.update(towerBalance()); DuneFX.towerNudge(tx.type === 'income' ? 1 : -1); }
function softDeleteTx(id){
  confirmModal('删除这笔账', '删除后可在回收站找回（30 天内）。', () => {
    const t = STORE.ledger.find(x => x.id === id); if (t){ t.deleted = Date.now(); save(); go('ledger'); toast('已移入回收站', 'ok'); }
  }, '删除');
}
function monthTx(m){
  return STORE.ledger.filter(t => !t.deleted && t.date.slice(0,7) === m);
}
function monthSum(m){
  let inc = 0, exp = 0;
  monthTx(m).forEach(t => { if (t.type === 'income') inc += Number(t.amount); else exp += Number(t.amount); });
  return {inc, exp, net: inc - exp};
}
function totalAssetsNow(){
  const g = STORE.assets.gold.reduce((s,r) => s + Number(r.grams||0), 0);
  const u = STORE.assets.stablecoin.reduce((s,r) => s + Number(r.qty||0), 0);
  const cash = STORE.assets.accounts.reduce((s,a) => s + Number(a.balance||0), 0);
  const goldVal = g * gramPrice(), uVal = u * usdtPrice();
  return {cash, goldGrams:g, goldVal, stableQty:u, stableVal:uVal, total: cash + goldVal + uVal};
}

/* ---------- 11. BGM 按钮状态刷新 ---------- */
function refreshBgmBtn(){
  const b = document.getElementById('bgmBtn');
  if (!b) return;
  b.classList.toggle('on', !!STORE.settings.bgm);
}

/* ---------- 12. 走势数据：代理 / 壳桥 / 本地累积 ---------- */
/* 黄金日 K（元/克）：优先本地代理（新浪转发），否则壳桥/本地快照 */
async function fetchGoldKline(days){
  days = days || 30;
  const fx = STORE.priceCache.fxUsdCny || 7.24;
  const toGram = r => ({date:r.date, o:r.o*fx/GRAM_PER_OZ, h:r.h*fx/GRAM_PER_OZ, l:r.l*fx/GRAM_PER_OZ, c:r.c*fx/GRAM_PER_OZ});
  // ① 本地代理（联网服务.py）
  try {
    const j = await fetchTimeout(SINA_K + days, 6000);
    if (j && j.k && j.k.length >= 2){
      const rows = j.usd ? j.k.map(toGram) : j.k.map(r => ({date:r.date, o:+r.o, h:+r.h, l:+r.l, c:+r.c}));
      return {rows, src: j.src || '新浪'};
    }
  } catch(e){}
  // ② 安卓壳桥（DuneBridge：Java 端直拉新浪，无 CORS 限制）
  try {
    if (window.DuneBridge && typeof DuneBridge.fetchUrl === 'function'){
      const raw = DuneBridge.fetchUrl('https://stock2.finance.sina.com.cn/futures/api/jsonp.php/var%20_=/GlobalFuturesService.getGlobalFuturesDailyKLine?symbol=XAU');
      const m = String(raw).match(/\[[\s\S]*\]/);
      const arr = JSON.parse(m[0]);
      if (arr && arr.length){
        const rows = arr.slice(-days).map(r => toGram({date:r.date, o:+r.open, h:+r.high, l:+r.low, c:+r.close}));
        return {rows, src: '新浪·壳桥'};
      }
    }
  } catch(e){}
  // ③ 本地每日快照（自动累积，克价）
  const ph = STORE.priceHistory.filter(p => p.goldGram);
  if (ph.length >= 2) return {rows: ph.slice(-days).map(p => ({date:p.date, o:p.goldGram, h:p.goldGram, l:p.goldGram, c:p.goldGram})), src: '本地快照'};
  return null;
}
/* USDT/CNY 日线：frankfurter 历史汇率（CORS 全开直连） */
async function fetchUsdtLine(days){
  days = days || 30;
  const d0 = new Date(Date.now() - days*86400000).toISOString().slice(0,10);
  const d1 = todayStr();
  try {
    const j = await fetchTimeout(GOLD_APIS.fxHist.replace('{d0}', d0).replace('{d1}', d1), 7000);
    const rates = (j && j.rates) || {};
    const rows = Object.keys(rates).sort().map(k => ({date:k, v:+(rates[k] && rates[k].CNY)})).filter(r => !isNaN(r.v) && r.v > 0);
    if (rows.length >= 2) return {rows, src: 'frankfurter 实时汇率'};
  } catch(e){}
  const ph = STORE.priceHistory.filter(p => p.usdt);
  if (ph.length >= 2) return {rows: ph.slice(-days).map(p => ({date:p.date, v:p.usdt})), src: '本地快照'};
  return null;
}
