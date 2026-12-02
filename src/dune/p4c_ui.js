/* ============ 沙丘 · p4c 视图：报表 / 设置 ============ */

/* ---------- 报表 ---------- */
const RPTS = {m:''};
function renderReport(host){
  if (!RPTS.m) RPTS.m = monthStr();
  const m = RPTS.m, sm = monthSum(m), pm = monthSum(monthKeyOffset(m, -1));
  const months = Array.from({length:6}, (_, i) => monthKeyOffset(m, i - 5));
  const sums = months.map(mm => monthSum(mm));
  const catSpend = {};
  monthTx(m).filter(t => t.type === 'expense').forEach(t => catSpend[t.cat] = (catSpend[t.cat]||0) + t.amount);
  const catPairs = Object.entries(catSpend).sort((a,b) => b[1]-a[1]);
  const yearMonths = m.slice(0,4);
  const wageList = STORE.wages.filter(w => w.month.startsWith(yearMonths)).sort((a,b)=>a.month<b.month?-1:1);
  const snap = STORE.snapshots.filter(s => s.month.startsWith(yearMonths));
  host.innerHTML = `
  <div class="card" style="margin-bottom:16px">
    <div class="vh"><div class="month-picker"><button id="rPrev">‹</button><span>${monthLabel(m)}</span><button id="rNext">›</button></div></div>
    <div class="grid g3">
      ${statCard('收入', sm.inc, pm.inc, true)}
      ${statCard('支出', sm.exp, pm.exp, false)}
      ${statCard('结余', sm.net, pm.net, true)}
    </div>
  </div>
  <div class="grid g2" style="margin-bottom:16px">
    <div class="card">
      <div class="vh"><h3>近 6 月收支趋势</h3></div>
      <div class="chart-wrap">${trendSvg(months, sums)}</div>
      <div class="legend"><span><i style="background:var(--accent)"></i>收入</span><span><i style="background:var(--bad)"></i>支出</span><span><i style="background:var(--ok)"></i>结余</span></div>
    </div>
    <div class="card">
      <div class="vh"><h3>本月支出结构</h3></div>
      ${catPairs.length ? `<div class="ring-wrap">${catDonut(catPairs)}<div style="flex:1">${catPairs.slice(0,6).map(([c,v]) => `
        <div class="kv"><span style="color:${catInfo(c).color}">${catInfo(c).name}</span><b class="money">${fmt(v)} · ${(v/sm.exp*100).toFixed(0)}%</b></div>`).join('')}
        ${catPairs.length>6?`<div class="kv"><span>其他 ${catPairs.length-6} 类</span><b class="money">${fmt(catPairs.slice(6).reduce((s,x)=>s+x[1],0))}</b></div>`:''}</div></div>`
      : '<div class="empty">本月还没有支出记录</div>'}
    </div>
  </div>
  <div class="grid g2">
    <div class="card">
      <div class="vh"><h3>购物消费专项 · 近 6 月</h3><span class="tag-soft">审判劝住冲动省下的钱</span></div>
      ${shopBars(months)}
      <div class="pwd-meta" style="margin-top:8px">本月购物 ${fmt(catSpend['shop']||0)} 元 · 审判「换金/再等」共 ${judgeSaved(m)} 元</div>
    </div>
    <div class="card">
      <div class="vh"><h3>审判统计 · ${yearMonths}</h3><span class="tag-soft">阿努比斯的战果</span></div>
      ${judgeStats(yearMonths)}
    </div>
  </div>
  <div class="grid g2" style="margin-top:16px">
    <div class="card">
      <div class="vh"><h3>${yearMonths} 工资汇总与趋势</h3>${wageList.length?`<span class="tag-soft">${wageList.length} 个月</span>`:''}</div>
      ${wageList.length > 1 ? wageTrendSvg(wageList) : ''}
      ${wageList.length ? `<table class="tb"><thead><tr><th>月份</th><th>应发</th><th>扣减</th><th>实发</th><th>状态</th></tr></thead><tbody>
        ${wageList.map(w => { const yf=w.rows.filter(r=>r.sign>0).reduce((s,r)=>s+r.amount,0), kf=w.rows.filter(r=>r.sign<0).reduce((s,r)=>s+r.amount,0);
        return `<tr><td>${w.month}</td><td class="money">${fmt(yf)}</td><td class="money" style="color:var(--bad)">-${fmt(kf)}</td><td class="money" style="color:var(--ok)">${fmt(w.net)}</td><td>${w.booked?'<span class="pill ok">已入账</span>':'<span class="pill">未入账</span>'}</td></tr>`; }).join('')}
        <tr><td><b>合计</b></td><td class="money"><b>${fmt(wageList.reduce((s,w)=>s+w.rows.filter(r=>r.sign>0).reduce((a,r)=>a+r.amount,0),0))}</b></td><td></td><td class="money"><b style="color:var(--ok)">${fmt(wageList.reduce((s,w)=>s+w.net,0))}</b></td><td></td></tr>
      </tbody></table>` : '<div class="empty">今年还没有工资单</div>'}
    </div>
    <div class="card">
      <div class="vh"><h3>沙丘年报 · ${yearMonths}</h3><span class="tag-soft">积沙成塔</span></div>
      <div class="year-hero"><b class="money" style="color:var(--accent)">+${fmt(months6Net(yearMonths))}</b><div style="color:var(--ink2);font-size:12.5px;margin-top:4px">今年以来攒下的沙 · 塔长高的部分</div></div>
      ${snap.length ? `<div class="kv"><span>净资产最新快照</span><b class="money">${fmt(snap[snap.length-1].netWorth)}</b></div>` : ''}
      <div class="kv"><span>黄金 ${fmtG(totalAssetsNow().goldGrams)}g</span><b class="money">${fmt(totalAssetsNow().goldVal)}</b></div>
      <div class="kv"><span>审判 ${STORE.judgments.filter(j=>new Date(j.ts).getFullYear()==yearMonths).length} 次</span><b>${STORE.judgments.filter(j=>new Date(j.ts).getFullYear()==yearMonths).filter(j=>j.verdict!=='buy').length} 次劝住了冲动</b></div>
    </div>
  </div>`;
  host.querySelector('#rPrev').addEventListener('click', () => { RPTS.m = monthKeyOffset(RPTS.m, -1); renderReport(host); });
  host.querySelector('#rNext').addEventListener('click', () => { RPTS.m = monthKeyOffset(RPTS.m, 1); renderReport(host); });
}
function months6Net(year){
  let net = 0;
  STORE.ledger.forEach(t => { if (!t.deleted && t.date.startsWith(year)) net += t.type==='income'?t.amount:-t.amount; });
  return net;
}
function trendSvg(months, sums){
  const W = 560, H = 190, P = 26;
  const all = sums.flatMap(s => [s.inc, s.exp, s.net]);
  const max = Math.max(...all, 100) * 1.08, min = Math.min(...all, 0) * 1.08;
  const X = i => P + i * (W - 2*P) / (months.length - 1);
  const Y = v => H - P - (v - min) / (max - min) * (H - 2*P);
  const line = key => sums.map((s, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(s[key]).toFixed(1)).join(' ');
  const zero = Y(0);
  const labels = months.map((mm, i) => `<text x="${X(i)}" y="${H-6}" font-size="10" text-anchor="middle" fill="var(--ink3)">${mm.slice(2)}</text>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto">
    <line x1="${P}" y1="${zero}" x2="${W-P}" y2="${zero}" stroke="var(--panel-bd)" stroke-dasharray="4 4"/>
    <path d="${line('inc')}" class="trend-line" style="stroke:var(--accent)"/>
    <path d="${line('exp')}" class="trend-line" style="stroke:var(--bad)"/>
    <path d="${line('net')}" class="trend-line" style="stroke:var(--ok)"/>
    ${sums.map((s,i)=>`<circle cx="${X(i)}" cy="${Y(s.inc)}" r="3.2" fill="var(--accent)"/><circle cx="${X(i)}" cy="${Y(s.exp)}" r="3.2" fill="var(--bad)"/>`).join('')}
    ${labels}</svg>`;
}
function catDonut(catPairs){
  const total = catPairs.reduce((s,x) => s + x[1], 0) || 1;
  const colors = catPairs.map(([c]) => catInfo(c).color);
  let acc = 0; const R = 52, C = 2*Math.PI*R;
  let paths = '';
  catPairs.forEach(([c,v], i) => {
    const frac = v/total, dash = frac*C - 2.5;
    paths += `<circle cx="60" cy="60" r="${R}" fill="none" stroke="${colors[i]}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${Math.max(0,dash)} ${C}" stroke-dashoffset="${-acc*C}" style="transition:stroke-dashoffset .8s"/>`;
    acc += frac;
  });
  return `<svg width="120" height="120" viewBox="0 0 120 120"><circle cx="60" cy="60" r="${R}" fill="none" stroke="var(--panel2)" stroke-width="14"/>${paths}
    <text x="60" y="58" text-anchor="middle" font-size="11" fill="var(--ink3)">支出</text>
    <text x="60" y="76" text-anchor="middle" font-size="15" font-weight="800" fill="var(--ink)">${fmtC(total)}</text></svg>`;
}

/* ---------- 设置 ---------- */
function renderSettings(host){
  const s = STORE.settings, gs = s.goldSource, L = s.llm;
  host.innerHTML = `
  <div class="grid g2" style="margin-bottom:16px">
    <div class="card">
      <div class="vh"><h3>主题</h3><span class="tag-soft">8 套 · 像素重绘 · 各配 8-bit 变奏曲</span></div>
      <div class="theme-grid">
        ${THEMES.map(t => `<div class="theme-card ${s.theme===t.id?'on':''}" data-theme="${t.id}">
          <div class="theme-swatch" style="background:${t.sw};${window.DuneWorld ? 'background-image:url(&quot;data:image/svg+xml;charset=utf-8,' + encodeURIComponent(DuneWorld.background(t.id)) + '&quot;);background-size:cover' : ''}"></div><b>${t.name}</b><span class="theme-arch">${t.arch}</span><small>${t.desc}</small></div>`).join('')}
      </div>
      <div class="field" style="margin-top:16px"><label>背景音乐（每主题一首 8-bit 变奏曲 · 120 秒 A/B 循环 · 响度已均衡）</label>
        <div class="seg"><button data-bgm="1" class="${s.bgm?'on':''}">播放</button><button data-bgm="0" class="${!s.bgm?'on':''}">关闭</button></div>
        <div style="display:flex;align-items:center;gap:10px;margin-top:8px">
          <span style="font-size:12px;color:var(--ink3)">音量</span>
          <input type="range" id="sBgmVol" min="5" max="100" value="${Math.round((s.bgmVol||.35)*100)}" style="flex:1;accent-color:var(--accent)">
          <span id="sBgmVolV" style="font-size:12px;color:var(--ink2);min-width:34px">${Math.round((s.bgmVol||.35)*100)}%</span>
        </div>
        <div class="pwd-meta">当前曲目：${DuneBGM.info() || (typeof MEDIA_BGM!=='undefined' && MEDIA_BGM[s.theme] ? MEDIA_BGM[s.theme].name : '—')} · 切主题自动换乐 · 8-bit 化内嵌 MP3（Pixabay 源曲免费商用）· A/B 两段变奏自动轮换</div>
      </div>
      <div class="field"><label>动效</label>
        <div class="seg"><button data-lm="0" class="${!s.lowMotion?'on':''}">流畅（全动效）</button><button data-lm="1" class="${s.lowMotion?'on':''}">节能（低动效）</button></div>
      </div>
      <div class="field"><label>沙之声（合成音效：沙落/金币/落锤）</label>
        <div class="seg"><button data-snd="1" class="${s.sound!==false?'on':''}">开启</button><button data-snd="0" class="${s.sound===false?'on':''}">静音</button></div>
        <div class="pwd-meta">零音频文件 · Web Audio 实时合成</div>
      </div>
      <div class="field"><label>试听</label><div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn" id="sndT1" style="font-size:12px">沙落</button><button class="btn" id="sndT2" style="font-size:12px">金币</button><button class="btn" id="sndT3" style="font-size:12px">天平吱呀</button><button class="btn" id="sndT4" style="font-size:12px">落锤</button>
      </div></div>
    </div>
    <div class="card">
      <div class="vh"><h3>金价数据源</h3><span class="tag-soft">小金猪链路</span></div>
      <div class="field"><label>自动金价（小金猪服务器 → 上游现货 → 手动兜底）</label>
        <div class="seg"><button data-auto="1" class="${gs.auto?'on':''}">自动</button><button data-auto="0" class="${!gs.auto?'on':''}">手动基准</button></div>
      </div>
      <div class="field"><label>手动基准克价（元/克，兜底与离线用）</label><input class="inp money" id="sGold" type="number" step="0.01" value="${gs.manualGramCny}"></div>
      <div class="field"><label>USDT 估值（实时汇率优先，此为兑底值）</label><input class="inp money" id="sUsdt" type="number" step="0.01" value="${gs.usdtCny}">
        <div class="pwd-meta">USDT 锚定美元，自动取 frankfurter 实时汇率（网络不可达时用此值）</div>
      </div>
      <button class="btn block" id="sRefresh">立即刷新金价</button>
      <div class="pwd-meta" style="margin-top:8px">当前：${STORE.priceCache.goldGramCny?fmt(STORE.priceCache.goldGramCny)+' 元/克（'+esc(STORE.priceCache.src)+'）':'未获取'}${STORE.priceCache.ts?' · '+new Date(STORE.priceCache.ts).toLocaleString('zh-CN'):''}</div>
    </div>
  </div>
  <div class="card" style="margin-bottom:16px">
    <div class="vh"><h3>大模型轨道（审判 AI 冠军）</h3><span class="tag-soft">OpenAI 兼容接口</span></div>
    <div class="field"><label>启用</label>
      <div class="seg"><button data-llm="1" class="${L.enabled?'on':''}">启用</button><button data-llm="0" class="${!L.enabled?'on':''}">关闭（仅本地引擎）</button></div>
    </div>
    <div class="grid g2">
      <div class="field"><label>接口地址（如 https://api.xxx.com/v1）</label><input class="inp" id="sLlUrl" value="${esc(L.baseUrl)}" placeholder="https://api.xxx.com/v1"></div>
      <div class="field"><label>模型名</label><input class="inp" id="sLlModel" value="${esc(L.model)}" placeholder="如 gpt-4o-mini / deepseek-chat"></div>
    </div>
    <div class="field"><label>API Key（仅存本机加密库）</label><input class="inp" type="password" id="sLlKey" value="${esc(L.apiKey)}" placeholder="sk-…"></div>
    <div class="pwd-meta">Key 与账本一同加密落盘，不联网上传；对话仅在审判时发起一次，只携带本地计算的数字事实。</div>
  </div>
  <div class="grid g2">
    <div class="card">
      <div class="vh"><h3>安全</h3></div>
      <div class="field"><label>自动锁屏</label><select class="inp" id="sLock">
        <option value="5" ${s.autoLockMin==5?'selected':''}>闲置 5 分钟</option>
        <option value="10" ${s.autoLockMin==10?'selected':''}>闲置 10 分钟</option>
        <option value="30" ${s.autoLockMin==30?'selected':''}>闲置 30 分钟</option>
        <option value="120" ${s.autoLockMin==120?'selected':''}>闲置 2 小时</option>
      </select></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn primary" id="sPwd">修改主密码</button>
        <button class="btn" id="sLockNow">立即锁屏</button>
      </div>
      <div class="pwd-meta" style="margin-top:10px">加密：PBKDF2-SHA256（31 万轮）派生 AES-256-GCM 密钥；密钥只活在内存，锁屏即焚。</div>
    </div>
    <div class="card">
      <div class="vh"><h3>数据</h3><span class="tag-soft">沙丘 ${DUNE_VERSION}</span></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn" id="sExp">导出加密备份</button>
        <button class="btn" id="sCsv">导出账本 CSV</button>
        <button class="btn" id="sImp">导入备份</button>
      </div>
      <div class="pwd-meta" style="margin:10px 0 0">备份为加密 JSON（需主密码才能还原），建议存 U 盘或网盘。</div>
      <div class="danger-zone" style="margin-top:14px">
        <b style="color:var(--bad);font-size:13px">危险区</b>
        <div style="font-size:12.5px;color:var(--ink2);margin:8px 0">清空全部账本、资产、预算与审判记录（不可恢复）。</div>
        <button class="btn danger" id="sWipe">清空所有数据</button>
      </div>
    </div>
  </div>
  <input type="file" id="sFile" accept=".json" style="display:none">`;
  bindSettings(host);
}
function bindSettings(host){
  const s = STORE.settings;
  host.querySelectorAll('.theme-card').forEach(c => c.addEventListener('click', () => {
    s.theme = c.dataset.theme; flushSave();
    document.documentElement.dataset.theme = s.theme;
    applyThemeBg();
    if (s.bgm){ DuneSFX.wake(); DuneBGM.setTheme(s.theme); }
    renderSettings(host); toast('已换上「' + themeConf().name + '」' + (s.bgm ? ' · 乐已换' : ''), 'ok');
  }));
  host.querySelectorAll('[data-bgm]').forEach(b => b.addEventListener('click', () => {
    s.bgm = b.dataset.bgm === '1'; flushSave();
    refreshBgmBtn();
    host.querySelectorAll('[data-bgm]').forEach(x => x.classList.toggle('on', x === b));
    if (s.bgm){ DuneSFX.wake(); DuneBGM.start(s.theme); toast('♪ ' + (DuneBGM.info() || themeConf().name), 'ok'); }
    else DuneBGM.stop();
  }));
  const vol = host.querySelector('#sBgmVol');
  if (vol) vol.addEventListener('input', e => {
    s.bgmVol = parseInt(e.target.value)/100; flushSave();
    const vv = host.querySelector('#sBgmVolV'); if (vv) vv.textContent = e.target.value + '%';
    DuneBGM.setVol();
  });
  host.querySelectorAll('[data-lm]').forEach(b => b.addEventListener('click', () => {
    s.lowMotion = b.dataset.lm === '1'; flushSave();
    document.body.classList.toggle('dune-low-motion', s.lowMotion);
    host.querySelectorAll('[data-lm]').forEach(x => x.classList.toggle('on', x === b));
  }));
  host.querySelectorAll('[data-snd]').forEach(b => b.addEventListener('click', () => {
    s.sound = b.dataset.snd === '1'; flushSave();
    host.querySelectorAll('[data-snd]').forEach(x => x.classList.toggle('on', x === b));
    if (s.sound) DuneSFX.sand(4);
  }));
  const sndT = (id, fn) => { const el = host.querySelector(id); if (el) el.addEventListener('click', () => { DuneSFX.wake(); fn(); }); };
  sndT('#sndT1', () => DuneSFX.sand(12));
  sndT('#sndT2', () => DuneSFX.coin());
  sndT('#sndT3', () => DuneSFX.creak());
  sndT('#sndT4', () => DuneSFX.gavel());
  host.querySelectorAll('[data-auto]').forEach(b => b.addEventListener('click', async () => {
    s.goldSource.auto = b.dataset.auto === '1'; flushSave();
    await refreshGold(true); renderSettings(host); if (_curView==='dash') go('dash');
  }));
  host.querySelector('#sGold').addEventListener('change', e => { s.goldSource.manualGramCny = parseFloat(e.target.value)||s.goldSource.manualGramCny; flushSave(); if(!s.goldSource.auto) refreshGold(false); });
  host.querySelector('#sUsdt').addEventListener('change', e => { s.goldSource.usdtCny = parseFloat(e.target.value)||s.goldSource.usdtCny; flushSave(); });
  host.querySelector('#sRefresh').addEventListener('click', async () => { await refreshGold(true); renderSettings(host); });
  host.querySelectorAll('[data-llm]').forEach(b => b.addEventListener('click', () => { s.llm.enabled = b.dataset.llm === '1'; flushSave(); renderSettings(host); }));
  host.querySelector('#sLlUrl').addEventListener('change', e => { s.llm.baseUrl = e.target.value.trim(); flushSave(); });
  host.querySelector('#sLlModel').addEventListener('change', e => { s.llm.model = e.target.value.trim(); flushSave(); });
  host.querySelector('#sLlKey').addEventListener('change', e => { s.llm.apiKey = e.target.value.trim(); flushSave(); });
  host.querySelector('#sLock').addEventListener('change', e => { s.autoLockMin = parseInt(e.target.value)||10; flushSave(); });
  host.querySelector('#sPwd').addEventListener('click', changePwdModal);
  host.querySelector('#sLockNow').addEventListener('click', () => { flushSave(); setTimeout(lock, 50); });
  host.querySelector('#sExp').addEventListener('click', exportVaultJson);
  host.querySelector('#sCsv').addEventListener('click', exportLedgerCsv);
  const file = host.querySelector('#sFile');
  host.querySelector('#sImp').addEventListener('click', () => file.click());
  file.addEventListener('change', () => { if (file.files[0]) importVaultFile(file.files[0]); file.value=''; });
  host.querySelector('#sWipe').addEventListener('click', () => {
    const m = openModal('清空所有数据', `
      <div style="font-size:13.5px;color:var(--ink2);line-height:1.9">此操作将<b style="color:var(--bad)">永久删除</b>：全部流水、工资单、资产持仓、预算、信封、审判历史。<br>请输入主密码确认：</div>
      <div class="field" style="margin-top:12px"><input class="inp" type="password" id="wp" placeholder="主密码"></div>`,
      `<button class="btn ghost" id="x">手抖了，取消</button><button class="btn danger" id="ok">确认清空</button>`);
    m.querySelector('#x').addEventListener('click', closeModal);
    m.querySelector('#ok').addEventListener('click', async () => {
      const pw = m.querySelector('#wp').value;
      try {
        const vault = readVault();
        const k = await deriveKey(pw, vault.salt);
        KEY = k;
        const chk = await decJSON(vault.verifier);
        if (chk.magic !== 'dune-ok') throw 0;
        Object.assign(STORE, {ledger:[], wages:[], assets:{accounts:[],gold:[],stablecoin:[]}, budgets:{}, envelopes:{}, judgments:[], snapshots:[]});
        flushSave(); closeModal(); go('dash'); toast('已清空，沙丘重新开始积攒', 'ok');
      } catch(e){ toast('密码不正确，已取消', 'bad'); }
    });
  });
}
function changePwdModal(){
  const m = openModal('修改主密码', `
    <div class="field"><label>当前密码</label><input class="inp" type="password" id="cp0"></div>
    <div class="field"><label>新密码（至少 6 位）</label><input class="inp" type="password" id="cp1"></div>
    <div class="field"><label>确认新密码</label><input class="inp" type="password" id="cp2"></div>
    <div class="pwd-meta">修改后将用新密码重新加密全部数据（数据不变，钥匙更换）。</div>`,
    `<button class="btn ghost" id="x">取消</button><button class="btn primary" id="ok">确认修改</button>`);
  m.querySelector('#x').addEventListener('click', closeModal);
  m.querySelector('#ok').addEventListener('click', async () => {
    try {
      const vault = readVault();
      const oldKey = await deriveKey(m.querySelector('#cp0').value, vault.salt);
      const chk = await (async () => { const keep = KEY; KEY = oldKey; try { return await decJSON(vault.verifier); } finally { KEY = keep; } })();
      if (chk.magic !== 'dune-ok') throw 0;
      const p1 = m.querySelector('#cp1').value, p2 = m.querySelector('#cp2').value;
      if (p1.length < 6) return toast('新密码至少 6 位', 'bad');
      if (p1 !== p2) return toast('两次输入不一致', 'bad');
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const saltB64 = b64.enc(salt);
      KEY = await deriveKey(p1, saltB64);
      const verifier = await encJSON({magic:'dune-ok'});
      const data = await encJSON(STORE);
      localStorage.setItem(DUNE_VAULT_KEY, JSON.stringify({v:1, salt:saltB64, verifier, data, hint:vault.hint||''}));
      flushSave(); closeModal(); toast('主密码已更换', 'ok');
    } catch(e){ toast('当前密码不正确', 'bad'); }
  });
}


/* ---------- 图表增强（v2.0）：购物专项 / 工资折线 / 审判统计 ---------- */
function shopBars(months){
  const vals = months.map(mm => monthTx(mm).filter(t => t.type==='expense' && t.cat==='shop').reduce((s,t)=>s+t.amount,0));
  const max = Math.max(...vals, 100);
  const avg = vals.reduce((s,v)=>s+v,0) / vals.length;
  return `<div class="shop-bars">${months.map((mm,i) => `
    <div class="sb-col" title="${mm}：${fmt(vals[i])} 元${vals[i]>avg?'（超均值）':''}">
      <div class="sb-val${vals[i]>avg?' over':''}">${vals[i]>0?fmtC(vals[i]):''}</div>
      <div class="sb-bar"><i style="height:${Math.max(4, vals[i]/max*100)}%;background:${vals[i]>avg?'linear-gradient(180deg,#ff6b6b,#e8b04b)':'linear-gradient(180deg,#f3d38a,#e8b04b)'}"></i></div>
      <div class="sb-m">${mm.slice(2)}</div>
    </div>`).join('')}</div>
  <div class="legend"><span><i style="background:#f3d38a"></i>正常</span><span><i style="background:#ff6b6b"></i>超均值线</span><span>均值 ${fmtC(avg)} 元</span></div>`;
}
function judgeSaved(m){
  return STORE.judgments.filter(j => j.verdict !== 'buy' && new Date(j.ts).getMonth() === (Number(m.split('-')[1])-1) && new Date(j.ts).getFullYear() === Number(m.split('-')[0]))
    .reduce((s,j) => s + j.price, 0);
}
function judgeStats(year){
  const js = STORE.judgments.filter(j => new Date(j.ts).getFullYear() == year);
  const buys = js.filter(j=>j.verdict==='buy'), waits = js.filter(j=>j.verdict==='wait'), swaps = js.filter(j=>j.verdict==='swap');
  const saved = waits.concat(swaps).reduce((s,j)=>s+j.price,0);
  const total = js.length || 1;
  return `
  <div class="grid g3" style="margin-bottom:12px">
    <div><div class="stat-cap">审判次数</div><b class="money" style="font-size:20px">${js.length}</b></div>
    <div><div class="stat-cap">劝住冲动</div><b class="money" style="font-size:20px;color:var(--ok)">${waits.length + swaps.length} 次</b></div>
    <div><div class="stat-cap">涉及金额</div><b class="money" style="font-size:20px;color:var(--accent)">${fmtC(saved)} 元</b></div>
  </div>
  ${js.length ? `<div class="progress" style="height:14px"><i style="width:${buys.length/total*100}%;background:linear-gradient(90deg,#5ad88b,#4cc9f0)"></i></div>
  <div class="legend" style="margin-top:8px">
    <span><i style="background:#5ad88b"></i>放行购买 ${buys.length}（${(buys.length/total*100).toFixed(0)}%）</span>
    <span><i style="background:#ffd166"></i>再等等 ${waits.length}</span>
    <span><i style="background:#8f7cf0"></i>换金 ${swaps.length}</span>
  </div>` : '<div class="empty">今年还没有审判记录</div>'}`;
}
function wageTrendSvg(list){
  const W = 540, H = 150, P = 26;
  const vals = list.map(w => w.net);
  const max = Math.max(...vals) * 1.12, min = Math.min(...vals) * .88;
  const X = i => P + i * (W - 2*P) / Math.max(1, list.length - 1);
  const Y = v => H - P - (v - min) / (max - min || 1) * (H - 2*P);
  const line = vals.map((v,i) => (i?'L':'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join(' ');
  return `<div class="chart-wrap" style="margin-bottom:10px"><svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto">
    <path d="${line}" class="trend-line"/>
    ${vals.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="3.4" fill="var(--accent)"/>`).join('')}
    ${list.map((w,i)=>`<text x="${X(i)}" y="${H-6}" font-size="10" text-anchor="middle" fill="var(--ink3)">${w.month.slice(2)}</text>`).join('')}
    ${list.map((w,i)=>`<text x="${X(i)}" y="${Y(w.net)-10}" font-size="9.5" text-anchor="middle" fill="var(--ink3)">${fmtC(w.net)}</text>`).join('')}
  </svg></div>`;
}