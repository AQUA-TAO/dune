/* ============ 沙丘 · p4a 视图：仪表盘 / 计算器 / 账本 / 工资 ============ */

/* ---------- 首页（原仪表盘 · v3.3：栏目点击互联 + 每日经济要闻） ---------- */
function renderDash(host){
  const a = totalAssetsNow();
  const m = monthStr(), sm = monthSum(m), pm = monthSum(monthKeyOffset(m, -1));
  const bud = STORE.budgets[m];
  const pct = sm.exp > 0 ? Math.round(sm.exp / (bud && bud.total || sm.exp) * 100) : 0;
  const barW = bud && bud.total > 0 ? Math.min(100, sm.exp / bud.total * 100) : 0;
  const netTotal = towerBalance();
  const world = DuneWorld.themes[STORE.settings.theme] || DuneWorld.themes.starry;
  const archMonths = 13;
  host.innerHTML = `
  <div class="quick-row">
    <button class="qbtn" id="qkCalc">＋ 记一笔</button>
    <button class="qbtn" id="qkSmart">📷 智能记账</button>
    <button class="qbtn alt" id="qkJudge">⚖ 秤心如意 · 该不该买？</button>
  </div>
  <div class="grid g23" style="margin-bottom:16px">
    <div class="card hover" data-go="assets" title="点击进入资产页">
      <div class="stat-cap"><span class="pill gold">总资产</span></div>
      <div class="hero-money money" id="dashTotal">${fmt(a.total)}</div>
      <div class="hero-sub" style="margin-top:10px">
        <span class="pill">现金 ${fmt(a.cash)}</span>
        <span class="pill gold">黄金 ${fmtG(a.goldGrams)}g ≈ ${fmt(a.goldVal)}</span>
        <span class="pill">稳定币 ${fmt(a.stableQty)} ≈ ${fmt(a.stableVal)}</span>
        <span class="pill">${a.goldGrams+0>0?'克价 '+fmt(gramPrice()):'克价 '+fmt(gramPrice())+' 元/克'}</span>
      </div>
    </div>
    <div class="card tower-card">
      <div class="vh"><h3>${world.name}</h3><button class="tower-ledger" data-go="ledger" aria-label="查看累计结余账本">结余 ${fmt(netTotal)} <span aria-hidden="true">↗</span></button></div>
      <div class="dash-tower"><canvas id="towerCv"></canvas><div class="tw-label">点击模型 · 散落重筑</div></div>
    </div>
  </div>
  <div class="grid g3" style="margin-bottom:16px">
    ${statCard('本月收入', sm.inc, pm.inc, true, 'report')}
    ${statCard('本月支出', sm.exp, pm.exp, false, 'report')}
    ${statCard('本月结余', sm.net, pm.net, true, 'ledger')}
  </div>
  <div class="grid g2">
    ${knowCardHtml()}
    <div class="card hover" data-go="budget" title="点击进入预算页">
      <div class="vh"><h3>本月预算</h3>${bud && bud.total ? `<span class="pill ${barW>=100?'bad':barW>=80?'warn':'ok'}">${Math.round(barW)}%</span>` : ''}</div>
      ${bud && bud.total ? `
        <div class="budget-bar"><div class="bb-top"><span>已支出 ${fmt(sm.exp)}</span><b>预算 ${fmt(bud.total)}</b></div>
        <div class="progress"><i class="${barW>=100?'over':barW>=80?'near':''}" style="width:${Math.min(100,barW)}%"></i></div></div>
        <div style="font-size:12px;color:var(--ink3)">剩余可用 ${fmt(Math.max(0, bud.total - sm.exp))} 元</div>` :
        `<div class="empty"><div class="big">还没有设置本月预算</div>给每一笔钱一个任务 → <button class="btn" id="goBudget">去设置预算</button></div>`}
    </div>
    <div class="card hover" data-go="assets" title="点击进入资产页">
      <div class="vh"><h3>资产配比</h3><span class="tag-soft">点击可去增持</span></div>
      <div class="ring-wrap">${donutSvg(a)}<div style="flex:1">
        <div class="kv"><span style="color:var(--sand)">黄金</span><b class="money">${a.total>0?Math.round(a.goldVal/a.total*100):0}%</b></div>
        <div class="kv"><span style="color:var(--accent2)">稳定币</span><b class="money">${a.total>0?Math.round(a.stableVal/a.total*100):0}%</b></div>
        <div class="kv"><span style="color:var(--neon)">现金</span><b class="money">${a.total>0?Math.round(a.cash/a.total*100):0}%</b></div>
      </div></div>
    </div>
    <div class="card" id="newsCard">
      <div class="vh"><h3>每日经济要闻</h3><button class="btn ghost" id="newsRefresh" style="font-size:11.5px;padding:4px 10px">↻ 刷新</button></div>
      <div id="newsList"><div class="news-loading">正在获取今日要闻…</div></div>
      <div class="news-src" id="newsSrc"></div>
    </div>
  </div>`;
  host.querySelectorAll('[data-go]').forEach(c => c.addEventListener('click', e => {
    if (e.target.closest('button') && e.target.closest('button') !== c) return;           // 卡内按钮不触发跳转
    go(c.dataset.go);
  }));
  host.querySelectorAll('.card[data-go]').forEach(c=>{c.tabIndex=0;c.setAttribute('role','link');c.addEventListener('keydown',e=>{if(e.target===c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();go(c.dataset.go);}});});
  host.querySelector('#qkCalc').addEventListener('click', () => go('calc'));
  host.querySelector('#qkJudge').addEventListener('click', () => go('judge'));
  host.querySelector('#qkSmart').addEventListener('click', () => openSmartEntry());
  bindKnowCard(host);
  const gb = host.querySelector('#goBudget'); if (gb) gb.addEventListener('click', () => go('budget'));
  DuneFX.tower(document.getElementById('towerCv'), netTotal);
  DuneFX.animMoney(document.getElementById('dashTotal'), a.total);
  loadNewsList(false);                                  // 每日经济要闻
  const nr = host.querySelector('#newsRefresh');
  if (nr) nr.addEventListener('click', e => { e.stopPropagation(); loadNewsList(true); });
}
function statCard(cap, val, prev, goodUp, goTo){
  const d = prev ? (val - prev) / Math.abs(prev || 1) * 100 : 0;
  const dTxt = prev ? (d > 0 ? '▲ ' : d < 0 ? '▼ ' : '持平 ') + Math.abs(d).toFixed(1) + '% 上月' : '首月';
  const cls = d > 0 ? (goodUp ? 'up' : 'down') : d < 0 ? (goodUp ? 'down' : 'up') : '';
  return `<div class="card hover" data-go="${goTo||'report'}" title="点击查看报表">
    <div class="stat-cap">${cap}</div>
    <div class="stat-big money ${val<0?'':''}" style="color:${val<0?'var(--bad)':cap==='本月支出'?'var(--ink)':'var(--ok)'}">${fmt(val)}</div>
    <div class="delta ${cls}" style="margin-top:6px">${dTxt}</div>
  </div>`;
}
/* —— 新闻列表加载（v3.3）—— */
async function loadNewsList(refresh){
  const box=document.getElementById('newsList'),src=document.getElementById('newsSrc'),button=document.getElementById('newsRefresh');
  if(!box||box.dataset.loading)return;box.dataset.loading='1';box.setAttribute('aria-busy','true');if(button)button.disabled=true;
  try{
    const result=await fetchNews(refresh);if(!box.isConnected)return;
    box.innerHTML=result.items.map((n,i)=>`<a class="news-row" href="${esc(n.url)}" target="_blank" rel="noopener noreferrer"><span class="news-idx">${String(i+1).padStart(2,'0')}</span><span class="news-t">${esc(n.t)}<small>${esc(n.src)}${n.ts?' · '+new Date(n.ts).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}):''}</small></span><span class="news-arrow" aria-hidden="true">↗</span></a>`).join('');
    const date=new Date(result.fetchedAt).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});
    if(src)src.textContent=result.live?'实时获取 · '+date:result.cached?'联网暂不可用 · 保留 '+date+' 缓存':'联网暂不可用 · '+date+' 核验快照';
    if(refresh)toast(result.live?'已更新五条要闻':'暂未获取新消息，保留已有要闻',result.live?'ok':'warn');
  }catch(e){box.innerHTML='<div class="news-loading">要闻暂不可用</div>';if(src)src.textContent='请稍后刷新';}
  finally{delete box.dataset.loading;box.removeAttribute('aria-busy');if(button)button.disabled=false;}
}
function donutSvg(a){
  const segs = [
    {v:a.goldVal, c:'var(--sand)'}, {v:a.stableVal, c:'var(--accent2)'}, {v:a.cash, c:'var(--neon)'}
  ].filter(s => s.v > 0);
  const total = segs.reduce((s,x)=>s+x.v, 0) || 1;
  let acc = 0; const R = 52, C = 2*Math.PI*R;
  let paths = `<circle cx="60" cy="60" r="${R}" fill="none" stroke="var(--panel2)" stroke-width="14"/>`;
  segs.forEach(s => {
    const frac = s.v/total, dash = frac*C - 3;
    paths += `<circle cx="60" cy="60" r="${R}" fill="none" stroke="${s.c}" stroke-width="14" stroke-linecap="round"
      stroke-dasharray="${Math.max(0,dash)} ${C}" stroke-dashoffset="${-acc*C}" style="transition:stroke-dashoffset .8s"/>`;
    acc += frac;
  });
  return `<svg width="120" height="120" viewBox="0 0 120 120">${paths}
    <text x="60" y="58" text-anchor="middle" font-size="11" fill="var(--ink3)">总资产</text>
    <text x="60" y="76" text-anchor="middle" font-size="15" font-weight="800" fill="var(--ink)" font-family="Segoe UI">${fmtC(a.total)}</text></svg>`;
}

/* ---------- 记一笔（v3.3：上下布局 + 环形图 + 贴近生活的细分） ---------- */
const CALC = {type:'expense', cat:'food', note:'', date:'', items:[], buf:'', lastCat:'', ring:'exp', sub:''};
function calcBufNum(){ const n = parseFloat(CALC.buf); return isNaN(n) ? 0 : n; }
/* 快捷词 → 大类（+可选细分）匹配：贴近主流记账软件的「快捷词直达」 */
function matchQuick(word){
  if (CALC.type === 'income'){
    const c = INCOME_CATS.find(c => (c.qk || c.name) === word || c.name === word);
    return c ? {cat: c.id, sub: ''} : null;
  }
  for (const c of EXPENSE_CATS){
    if ((c.qk === word) || (c.name === word)) return {cat: c.id, sub: ''};
    if (c.sub && c.sub.includes(word)) return {cat: c.id, sub: word};
  }
  return null;
}
function renderCalc(host){
  if (!CALC.date) CALC.date = todayStr();
  host.innerHTML = `
  <div class="calc-grid">
    <div class="card calc-main">
      <div class="calc-screen">
        <div class="seg" style="margin-bottom:12px">
          <button data-t="expense" class="${CALC.type==='expense'?'on':''}">支出</button>
          <button data-t="income" class="${CALC.type==='income'?'on':''}">收入</button>
        </div>
        <div class="calc-amount money ${CALC.type==='income'?'income':''}" id="calcAmt">${CALC.buf || '0'}</div>
        <div class="calc-equiv" id="calcEquiv"></div>
        <div class="calc-items" id="calcItems"></div>
        <div class="calc-total"><span>待入账 ${CALC.items.length} 笔</span><b class="money" id="calcSum">0.00</b></div>
      </div>
      <div class="calc-forms">
        <div class="cat-quick" id="calcQuick"></div>
        <div class="cat-sub" id="calcSub"></div>
        <div class="grid g3" style="gap:10px;margin-top:10px">
          <div class="field"><label for="calcCat">分类</label><select class="inp" id="calcCat"></select></div>
          <div class="field"><label for="calcNote">备注（选填）</label><input class="inp" id="calcNote" placeholder="细分/店名" maxlength="40"></div>
          <div class="field"><label for="calcDate">日期</label><input class="inp" type="date" id="calcDate"></div>
        </div>
        <div class="calc-pad" style="margin-top:12px">
          <button class="ckey numk" data-k="7">7</button><button class="ckey numk" data-k="8">8</button><button class="ckey numk" data-k="9">9</button><button class="ckey del" data-k="back">⌫</button>
          <button class="ckey numk" data-k="4">4</button><button class="ckey numk" data-k="5">5</button><button class="ckey numk" data-k="6">6</button><button class="ckey op" data-k="clear">C</button>
          <button class="ckey numk" data-k="1">1</button><button class="ckey numk" data-k="2">2</button><button class="ckey numk" data-k="3">3</button><button class="ckey op" data-k="plus">＋ 记入</button>
          <button class="ckey numk" data-k="0">0</button><button class="ckey numk" data-k=".">.</button><button class="ckey numk" data-k="00">00</button><button class="ckey eq" data-k="done">完成入账</button>
        </div>
      </div>
    </div>
    <div class="card calc-ring">
      <div class="vh"><h3>本月结构</h3>
        <div class="seg seg-mini"><button data-r="exp" class="${CALC.ring==='exp'?'on':''}">支出</button><button data-r="inc" class="${CALC.ring==='inc'?'on':''}">收入</button></div>
      </div>
      <div id="calcRingBody"></div>

    </div>
  </div>`;
  const catList = CALC.type === 'income' ? INCOME_CATS : EXPENSE_CATS;
  if (!catList.find(c => c.id === CALC.cat)) CALC.cat = catList[0].id;
  const sel = host.querySelector('#calcCat');
  sel.innerHTML = catList.map(c => `<option value="${c.id}" ${c.id===CALC.cat?'selected':''}>${c.name}</option>`).join('');
  host.querySelectorAll('.seg[data-t] button, .calc-screen .seg button').forEach(b => b.addEventListener('click', () => {
    if (!b.dataset.t) return;
    CALC.type = b.dataset.t;
    const old = CALC.cat; CALC.cat = (CALC.type==='income'?INCOME_CATS:EXPENSE_CATS).find(c=>c.id===old)?.id || (CALC.type==='income'?INCOME_CATS:EXPENSE_CATS)[0].id;
    CALC.sub = '';
    renderCalc(host = document.getElementById('v-calc'));
  }));
  host.querySelectorAll('[data-r]').forEach(b => b.addEventListener('click', () => {
    CALC.ring = b.dataset.r;
    host.querySelectorAll('[data-r]').forEach(x => x.classList.toggle('on', x === b));
    renderCalcRing(host);
  }));
  host.querySelectorAll('.calc-ring .card, #calcRingBody').forEach(el => el.addEventListener('click', () => {
    CALC.ring = CALC.ring === 'exp' ? 'inc' : 'exp';
    host.querySelectorAll('[data-r]').forEach(x => x.classList.toggle('on', x.dataset.r === CALC.ring));
    renderCalcRing(host);
  }));
  host.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => keyPress(b.dataset.k)));
  const dateI = host.querySelector('#calcDate');
  dateI.value = CALC.date;
  dateI.addEventListener('change', () => CALC.date = dateI.value || todayStr());
  host.querySelector('#calcNote').value = CALC.note;
  host.querySelector('#calcNote').addEventListener('input', e => CALC.note = e.target.value);
  sel.addEventListener('change', () => { CALC.cat = sel.value; CALC.sub = ''; renderCalcSide(host); });
  renderCalcSide(host);
  renderCalcRing(host);
}
function renderCalcSide(host){
  const quickBox = host.querySelector('#calcQuick');
  const subBox = host.querySelector('#calcSub');
  const cats = CALC.type === 'income' ? INCOME_CATS : EXPENSE_CATS;
  const quick = CALC.type === 'income'
    ? INCOME_CATS.map(c => c.name)
    : QUICK_DEFAULT;
  quickBox.innerHTML = quick.map(w => {
    const m = matchQuick(w);
    const on = m && m.cat === CALC.cat && (m.sub ? CALC.sub === m.sub : !m.sub);
    return `<button data-w="${w}" class="${on?'on':''}">${w}</button>`;
  }).join('');
  quickBox.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    const m = matchQuick(b.dataset.w);
    if (m){ CALC.cat = m.cat; CALC.sub = m.sub || ''; if (m.sub) CALC.note = b.dataset.w; }
    host.querySelector('#calcCat').value = CALC.cat;
    host.querySelector('#calcNote').value = CALC.note;
    renderCalcSide(host);
  }));
  const cur = cats.find(c => c.id === CALC.cat);
  subBox.innerHTML = (cur && cur.sub) ? `<span class="sub-cap">细分：</span>` + cur.sub.map(s => `<button data-s="${s}" class="${CALC.sub===s?'on':''}">${s}</button>`).join('') : '';
  subBox.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    const previousSub = CALC.sub; CALC.sub = b.dataset.s;
    if (!CALC.note || CALC.note === previousSub) CALC.note = b.dataset.s;
    host.querySelector('#calcNote').value = CALC.note;
    renderCalcSide(host);
  }));
  refreshCalcScreen();
}
/* —— 本月结构环形图（支出/收入可切换，记一笔即变） —— */
function renderCalcRing(host){
  const body = host.querySelector('#calcRingBody');
  if (!body) return;
  const m = monthStr(), kind = CALC.ring;
  const agg = {};
  STORE.ledger.forEach(t => {
    if (t.deleted || t.date.slice(0,7) !== m) return;
    if (kind === 'exp' ? t.type !== 'expense' : t.type !== 'income') return;
    agg[t.cat] = (agg[t.cat] || 0) + t.amount;
  });
  const cats = kind === 'exp' ? EXPENSE_CATS : INCOME_CATS;
  const arr = cats.map(c => ({name: c.name, color: c.color, v: agg[c.id] || 0})).filter(c => c.v > 0).sort((a, b) => b.v - a.v);
  const total = arr.reduce((s, x) => s + x.v, 0);
  let acc = 0; const R = 46, C = 2 * Math.PI * R;
  let paths = `<circle cx="60" cy="60" r="${R}" fill="none" stroke="var(--panel2)" stroke-width="16"/>`;
  arr.forEach(s => {
    const frac = s.v / (total || 1), dash = frac * C - 3;
    paths += `<circle cx="60" cy="60" r="${R}" fill="none" stroke="${s.color}" stroke-width="16" stroke-linecap="round"
      stroke-dasharray="${Math.max(0,dash)} ${C}" stroke-dashoffset="${-acc*C}" style="transition:stroke-dashoffset .6s"/>`;
    acc += frac;
  });
  const list = arr.slice(0, 6).map(s => `
    <div class="ring-row"><span class="ring-dot" style="background:${s.color}"></span><span class="ring-name">${s.name}</span>
    <b class="money">${fmt(s.v)}</b><span class="ring-pct">${total ? Math.round(s.v/total*100) : 0}%</span></div>`).join('') || '<div class="empty">本月还没有记录</div>';
  body.innerHTML = `
    <div class="ring-wrap"><svg width="120" height="120" viewBox="0 0 120 120">${paths}
      <text x="60" y="56" text-anchor="middle" font-size="10" fill="var(--ink3)">${kind==='exp'?'本月支出':'本月收入'}</text>
      <text x="60" y="74" text-anchor="middle" font-size="14" font-weight="800" fill="var(--ink)" font-family="DunePix,monospace">${fmtC(total)}</text></svg>
      <div class="ring-list">${list}</div>
    </div>`;
}
function keyPress(k){
  const audio = null;
  if (k === 'back'){ CALC.buf = CALC.buf.slice(0, -1); }
  else if (k === 'clear'){ CALC.buf = ''; }
  else if (k === '.'){ if (!CALC.buf.includes('.')) CALC.buf = (CALC.buf || '0') + '.'; if (CALC.buf==='00.') CALC.buf='0.'; }
  else if (k === '00'){ if (CALC.buf && !CALC.buf.endsWith('.')) CALC.buf += '00'; }
  else if (k === 'plus'){ commitOne(false); }
  else if (k === 'done'){ commitOne(true); return; }
  else { if (CALC.buf.replace('.','').length < 9) CALC.buf += k; }
  refreshCalcScreen();
  DuneFX.keyPulse();
}
function commitOne(finish){
  const n = calcBufNum();
  const host = document.getElementById('v-calc');
  if (n > 0){
    CALC.items.push({cat: CALC.cat, note: CALC.note.trim(), amount: Math.round(n*100)/100, type: CALC.type});
    CALC.buf = '';
    DuneFX.sandDrop();
  } else if (!finish){ toast('先输入金额', 'warn'); return; }
  if (finish){
    if (CALC.items.length === 0){ toast('金额为 0，未入账', 'warn'); return; }
    const date = CALC.date || todayStr();
    CALC.items.forEach(it => addTx({type: it.type, cat: it.cat, amount: it.amount, note: it.note, date, src:'calc'}));
    const cnt = CALC.items.length, sum = CALC.items.reduce((s,i)=>s+i.amount,0);
    toast(`已入账 ${cnt} 笔 · ${fmt(sum)} 元${CALC.type==='income'?'':'，聚沙又负一层'}`, 'ok');
    CALC.items = []; CALC.note = '';
    go('ledger');
    return;
  }
  refreshCalcScreen(); if (host) renderCalcSide(host);
}
function refreshCalcScreen(){
  const amtEl = document.getElementById('calcAmt'), eqEl = document.getElementById('calcEquiv'), itEl = document.getElementById('calcItems'), sumEl = document.getElementById('calcSum');
  if (!amtEl) return;
  amtEl.textContent = CALC.buf || '0';
  amtEl.classList.toggle('income', CALC.type === 'income');
  const n = calcBufNum(), gp = gramPrice(), up = usdtPrice();
  if (n > 0 && CALC.type === 'expense'){
    const g = n / gp, u = n / up;
    const m = monthStr(); const inc = monthSum(m).inc || 1;
    eqEl.innerHTML = `≈ <b>${fmtG(g)} 克金</b> ≈ <b>${u.toFixed(1)} USDT</b> ≈ 月收入 ${(n/inc*100).toFixed(1)}%`;
  } else if (n > 0){ eqEl.innerHTML = CALC.type==='income' ? '一笔收入，沙塔将长高' : ''; }
  else eqEl.innerHTML = '&nbsp;';
  itEl.innerHTML = CALC.items.map((it, i) => `
    <div class="calc-item"><span class="ci-l"><span class="pill" style="padding:2px 9px">${catInfo(it.cat, it.type==='income').name}</span>${it.note?esc(it.note):''}</span>
    <span style="display:flex;align-items:center;gap:8px"><b class="money">${fmt(it.amount)}</b><button class="ci-del" data-i="${i}">撤销</button></span></div>`).join('') || '<div style="font-size:12px;color:var(--ink3);padding:4px 2px">「＋ 记入」可连续累积多笔，最后一键入账</div>';
  itEl.querySelectorAll('.ci-del').forEach(b => b.addEventListener('click', () => { CALC.items.splice(Number(b.dataset.i), 1); refreshCalcScreen(); }));
  sumEl.textContent = fmt(CALC.items.reduce((s,i)=>s+i.amount,0));
}

/* ---------- 账本 ---------- */
const LEDG = {m:'', type:'all', cat:'', kw:'', bin:false};
function renderLedger(host){
  if (!LEDG.m) LEDG.m = monthStr();
  const list = STORE.ledger.filter(t => LEDG.bin ? (t.deleted) : (!t.deleted && t.date.slice(0,7) === LEDG.m))
    .filter(t => LEDG.type === 'all' || t.type === LEDG.type)
    .filter(t => !LEDG.cat || t.cat === LEDG.cat)
    .filter(t => !LEDG.kw || (t.note||'').includes(LEDG.kw) || catInfo(t.cat, t.type==='income').name.includes(LEDG.kw))
    .sort((a,b) => a.date < b.date ? 1 : a.date > b.date ? -1 : (b.id > a.id ? 1 : -1));
  const sm = monthSum(LEDG.m);
  const days = {};
  list.forEach(t => { (days[t.date] = days[t.date] || []).push(t); });
  host.innerHTML = `
  <div class="card" style="margin-bottom:16px">
    <div class="vh">
      <div class="month-picker"><button id="mPrev">‹</button><span>${monthLabel(LEDG.m)}</span><button id="mNext">›</button></div>
      <button class="btn ghost" id="lBin" style="font-size:12.5px">${LEDG.bin?'回正常视图':'回收站'}</button>
    </div>
    <div class="grid g3">
      <div><div class="stat-cap">月收入</div><b class="money" style="color:var(--ok);font-size:19px">${fmt(sm.inc)}</b></div>
      <div><div class="stat-cap">月支出</div><b class="money" style="font-size:19px">${fmt(sm.exp)}</b></div>
      <div><div class="stat-cap">月结余</div><b class="money" style="color:${sm.net>=0?'var(--ok)':'var(--bad)'};font-size:19px">${fmt(sm.net)}</b></div>
    </div>
    <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap">
      <div class="seg" style="flex:1;min-width:150px"><button data-v="all" class="${LEDG.type==='all'?'on':''}">全部</button><button data-v="expense" class="${LEDG.type==='expense'?'on':''}">支出</button><button data-v="income" class="${LEDG.type==='income'?'on':''}">收入</button></div>
      <select class="inp" id="lCat" style="width:130px"><option value="">全部分类</option>${(LEDG.type==='income'?INCOME_CATS:EXPENSE_CATS).map(c=>`<option value="${c.id}" ${LEDG.cat===c.id?'selected':''}>${c.name}</option>`).join('')}</select>
      <input class="inp" id="lKw" placeholder="搜备注 / 分类" style="width:150px" value="${esc(LEDG.kw)}">
    </div>
  </div>
  ${LEDG.bin ? `<div class="pill warn" style="margin-bottom:10px">回收站 · 删除的账在这里（30 天后自动清理）</div>` : ''}
  <div id="lFlow">
  ${list.length === 0 ? `<div class="empty"><div class="big">${LEDG.bin?'回收站是空的':'本月还没有账'}</div>${LEDG.bin?'':'去「记一笔」撒下第一粒沙'}</div>` :
    Object.keys(days).sort((a,b)=>a<b?1:-1).map(d => `
      <div class="flow-day"><span>${d}</span><b>${fmt(days[d].reduce((s,t)=>s+(t.type==='income'?t.amount:-t.amount),0))}</b></div>
      ${days[d].map(t => flowItemHtml(t, LEDG.bin)).join('')}`).join('')}
  </div>
  ${!LEDG.bin && list.length ? `<button class="btn ghost block" id="lCsv" style="margin-top:8px">导出本月账单 CSV</button>` : ''}`;
  host.querySelector('#mPrev').addEventListener('click', () => { LEDG.m = monthKeyOffset(LEDG.m, -1); renderLedger(host); });
  host.querySelector('#mNext').addEventListener('click', () => { LEDG.m = monthKeyOffset(LEDG.m, 1); renderLedger(host); });
  host.querySelector('#lBin').addEventListener('click', () => { LEDG.bin = !LEDG.bin; renderLedger(host); });
  host.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => { LEDG.type = b.dataset.v; LEDG.cat=''; renderLedger(host); }));
  host.querySelector('#lCat').addEventListener('change', e => { LEDG.cat = e.target.value; renderLedger(host); });
  const kw = host.querySelector('#lKw');
  kw.addEventListener('input', () => { LEDG.kw = kw.value.trim(); const fl = host.querySelector('#lFlow'); renderLedger(host); kw.focus(); });
  const csv = host.querySelector('#lCsv'); if (csv) csv.addEventListener('click', exportLedgerCsv);
  bindFlowEvents(host);
}
function flowItemHtml(t, bin){
  const ci = catInfo(t.cat, t.type === 'income');
  return `<div class="flow-item" data-id="${t.id}">
    <div class="flow-ico ${t.type==='income'?'inc':'exp'}">${esc(ci.name.slice(0,2))}</div>
    <div class="flow-main"><b>${t.note ? esc(t.note) : esc(ci.name)}</b><small>${t.date}${t.src==='calc'?' · 计算器':''}${t.deleted?' · 已删除':''}</small></div>
    <div class="flow-amt money ${t.type==='income'?'inc':'exp'}">${t.type==='income'?'+':'-'}${fmt(t.amount)}</div>
    <div class="flow-act">
      ${bin ? `<button class="icon-btn" data-act="restore">恢复</button><button class="icon-btn del" data-act="purge">彻底删除</button>`
            : `<button class="icon-btn" data-act="edit">改</button><button class="icon-btn del" data-act="del">删</button>`}
    </div>
  </div>`;
}
function bindFlowEvents(host){
  host.querySelectorAll('.flow-item .flow-act button').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    const id = b.closest('.flow-item').dataset.id, act = b.dataset.act;
    const t = STORE.ledger.find(x => x.id === id); if (!t) return;
    if (act === 'del') softDeleteTx(id);
    else if (act === 'restore'){ delete t.deleted; flushSave(); renderLedger(host); toast('已恢复', 'ok'); }
    else if (act === 'purge') confirmModal('彻底删除', '这笔账将<b>永久消失</b>，无法恢复。', () => { STORE.ledger = STORE.ledger.filter(x => x.id !== id); flushSave(); renderLedger(host); toast('已彻底删除', 'ok'); }, '彻底删除');
    else if (act === 'edit') editTxModal(t, host);
  }));
}
function editTxModal(t, host){
  const m = openModal('修改这笔账', `
    <div class="seg" id="etSeg" style="margin-bottom:12px"><button data-v="expense" class="${t.type!=='income'?'on':''}">支出</button><button data-v="income" class="${t.type==='income'?'on':''}">收入</button></div>
    <div class="field"><label>金额</label><input class="inp" id="etAmt" type="number" step="0.01" value="${t.amount}"></div>
    <div class="field"><label>分类</label><select class="inp" id="etCat"></select></div>
    <div class="field"><label>日期</label><input class="inp" type="date" id="etDate" value="${t.date}"></div>
    <div class="field"><label>备注</label><input class="inp" id="etNote" value="${esc(t.note||'')}" maxlength="40"></div>`,
    `<button class="btn ghost" id="etCancel">取消</button><button class="btn primary" id="etOk">保存修改</button>`);
  const segBtns = m.querySelectorAll('#etSeg button');
  let type = t.type;
  const fillCats = () => { const cl = type==='income'?INCOME_CATS:EXPENSE_CATS;
    m.querySelector('#etCat').innerHTML = cl.map(c=>`<option value="${c.id}" ${t.cat===c.id?'selected':''}>${c.name}</option>`).join(''); };
  fillCats();
  segBtns.forEach(b => b.addEventListener('click', () => { type = b.dataset.v; segBtns.forEach(x=>x.classList.toggle('on', x===b)); fillCats(); }));
  m.querySelector('#etCancel').addEventListener('click', closeModal);
  m.querySelector('#etOk').addEventListener('click', () => {
    const amt = parseFloat(m.querySelector('#etAmt').value);
    if (!(amt > 0)) return toast('金额无效', 'bad');
    t.amount = Math.round(amt*100)/100; t.type = type; t.cat = m.querySelector('#etCat').value;
    t.date = m.querySelector('#etDate').value || t.date; t.note = m.querySelector('#etNote').value.trim();
    flushSave(); closeModal(); renderLedger(host); toast('已修改', 'ok');
  });
}

/* ---------- 工资明细 ---------- */
const WAGEF = {editingId:null};
function renderWage(host){
  const ws = STORE.wages.slice().sort((a,b)=>a.month<b.month?1:-1);
  host.innerHTML = `
  <div class="card" style="margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
    <div><div class="stat-cap">工资单</div><b style="font-size:17px">${ws.length} 个月 · 明细到每一项</b></div>
    <button class="btn primary" id="wNew">＋ 新建工资单</button>
  </div>
  ${ws.length === 0 ? `<div class="empty card"><div class="big">还没有工资单</div>把基本工资、绩效、五险一金、个税一条条记清楚<br>实发自动算，还能一键入账到账本</div>` :
    `<div class="grid g3">${ws.map(w => wageCardHtml(w)).join('')}</div>`}`;
  host.querySelector('#wNew').addEventListener('click', () => wageModal(null, host));
  bindWageCards(host);
}
function wageCardHtml(w){
  const rows = w.rows || [];
  const yf = rows.filter(r=>r.sign>0).reduce((s,r)=>s+Number(r.amount||0),0);
  const kf = rows.filter(r=>r.sign<0).reduce((s,r)=>s+Number(r.amount||0),0);
  return `<div class="card hover">
    <div class="vh"><h3>${w.month}</h3>${w.booked?'<span class="pill ok">已入账</span>':'<span class="pill">未入账</span>'}</div>
    <div class="kv"><span>应发合计</span><b class="money">${fmt(yf)}</b></div>
    <div class="kv"><span>扣减合计</span><b class="money" style="color:var(--bad)">-${fmt(kf)}</b></div>
    <div class="kv"><span>实发</span><b class="money" style="color:var(--ok);font-size:16px">${fmt(w.net)}</b></div>
    ${w.memo?`<div style="font-size:12px;color:var(--ink3);margin-top:8px">${esc(w.memo)}</div>`:''}
    <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
      ${w.booked?'':`<button class="btn" data-act="book" data-id="${w.id}" style="flex:1;font-size:12.5px">入账到账本</button>`}
      <button class="btn ghost" data-act="edit" data-id="${w.id}" style="font-size:12.5px">编辑</button>
      <button class="btn danger" data-act="del" data-id="${w.id}" style="font-size:12.5px">删除</button>
    </div>
  </div>`;
}
function bindWageCards(host){
  host.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => {
    const w = STORE.wages.find(x => x.id === b.dataset.id); if (!w) return;
    const act = b.dataset.act;
    if (act === 'edit') wageModal(w, host);
    else if (act === 'del') confirmModal('删除工资单', `删除 ${w.month} 的工资单，账本已入账的流水不受影响。`, () => { STORE.wages = STORE.wages.filter(x => x.id !== w.id); flushSave(); renderWage(host); }, '删除');
    else if (act === 'book'){
      confirmModal('入账到账本', `将以<b>工资收入 ${fmt(w.net)} 元</b>记入今天的账本（分类：工资）。`, () => {
        addTx({type:'income', cat:'salary', amount: w.net, note: w.month + ' 工资（实发）', src:'wage'});
        w.booked = true; flushSave(); renderWage(host); toast('已入账，沙塔长高了', 'ok');
      }, '入账');
    }
  }));
}
function wageModal(w, host){
  WAGEF.editingId = w ? w.id : null;
  const rows = w ? JSON.parse(JSON.stringify(w.rows)) : WAGE_TEMPLATE.map(r => Object.assign({}, r, {amount:''}));
  const m = openModal(w ? '编辑工资单' : '新建工资单', `
    <div class="field"><label>月份</label><input class="inp" type="month" id="wgMonth" value="${w?w.month:monthStr()}"></div>
    <div class="stat-cap" style="margin-bottom:8px">明细（＋加项 / −扣项，实发自动计算）</div>
    <div id="wgRows"></div>
    <button class="wage-add block" id="wgAddRow" style="width:100%">＋ 加一行</button>
    <div class="wage-net" style="margin-top:14px"><span>实发（应发 − 扣减）</span><b class="money" id="wgNet">--</b></div>
    <div class="field" style="margin-top:14px"><label>备注（选填）</label><input class="inp" id="wgMemo" value="${esc(w?w.memo||'':'')}" maxlength="60"></div>`,
    `<button class="btn ghost" id="wgCancel">取消</button><button class="btn primary" id="wgOk">保存工资单</button>`);
  const rowsBox = m.querySelector('#wgRows');
  const drawRows = () => {
    rowsBox.innerHTML = rows.map((r,i) => `
      <div class="wage-row">
        <input class="inp wg-name" data-i="${i}" value="${esc(r.name)}" placeholder="项目名">
        <input class="inp wg-amt" data-i="${i}" value="${r.amount===''
?'':r.amount}" placeholder="0.00">
        <button class="wage-sign ${r.sign>0?'on':''}" data-i="${i}">${r.sign>0?'＋':'−'}</button>
        <button class="icon-btn" data-del="${i}">✕</button>
      </div>`).join('');
    rowsBox.querySelectorAll('.wg-name').forEach(x => x.addEventListener('input', () => rows[+x.dataset.i].name = x.value));
    rowsBox.querySelectorAll('.wg-amt').forEach(x => x.addEventListener('input', () => { rows[+x.dataset.i].amount = x.value; calcNet(); }));
    rowsBox.querySelectorAll('.wage-sign').forEach(x => x.addEventListener('click', () => { rows[+x.dataset.i].sign *= -1; drawRows(); calcNet(); }));
    rowsBox.querySelectorAll('[data-del]').forEach(x => x.addEventListener('click', () => { rows.splice(+x.dataset.del,1); drawRows(); calcNet(); }));
    calcNet();
  };
  const calcNet = () => {
    let net = 0;
    rows.forEach(r => { const a = parseFloat(r.amount); if (!isNaN(a)) net += r.sign * a; });
    m.querySelector('#wgNet').textContent = fmt(net);
    return Math.round(net*100)/100;
  };
  drawRows();
  m.querySelector('#wgAddRow').addEventListener('click', () => { rows.push({name:'', amount:'', sign:1}); drawRows(); });
  m.querySelector('#wgCancel').addEventListener('click', closeModal);
  m.querySelector('#wgOk').addEventListener('click', () => {
    const month = m.querySelector('#wgMonth').value; if (!month) return toast('请选月份','bad');
    const net = calcNet();
    const clean = rows.map(r => ({name:(r.name||'').trim(), amount:parseFloat(r.amount)||0, sign:r.sign})).filter(r => r.name);
    if (net <= 0) return toast('实发金额需大于 0', 'bad');
    if (WAGEF.editingId){
      const w = STORE.wages.find(x => x.id === WAGEF.editingId);
      Object.assign(w, {month, rows: clean, net, memo: m.querySelector('#wgMemo').value.trim()});
    } else STORE.wages.push({id:uid(), month, rows: clean, net, memo: m.querySelector('#wgMemo').value.trim(), booked:false});
    flushSave(); closeModal(); renderWage(host); toast('工资单已保存', 'ok');
  });
}


/* ---------- 每日一沙 · 知识卡（边攒边学） ---------- */
function knowOfDay(offset){
  const seed = dateSeed() + (offset || 0);
  return KNOWLEDGE[seed % KNOWLEDGE.length];
}
function knowCardHtml(){
  const k = knowOfDay(0);
  return `
  <div class="card know-card">
    <div class="vh"><h3>每日一沙 · 边攒边学</h3><span class="pill gold">${esc(k.tag)}</span></div>
    <div class="kq">${esc(k.q)}</div>
    <div class="ka">${esc(k.a)}</div>
    <div class="ks">${esc(k.s)} · 知识卡片非投资建议</div>
    <div style="display:flex;gap:8px;margin-top:10px">
      <button class="btn ghost" id="kNext" style="font-size:12px;padding:6px 14px">再学一粒沙 →</button>
    </div>
  </div>`;
}
function bindKnowCard(host){
  const btn = host.querySelector('#kNext');
  if (btn) btn.addEventListener('click', () => {
    window._knowOffset = (window._knowOffset || 0) + 1;
    const k = knowOfDay(window._knowOffset);
    host.querySelector('.kq').textContent = k.q;
    host.querySelector('.ka').textContent = k.a;
    host.querySelector('.ks').textContent = k.s + ' · 知识卡片非投资建议';
    const tag = host.querySelector('.know-card .pill.gold'); if (tag) tag.textContent = k.tag;
    DuneSFX.sand(4);
  });
}
