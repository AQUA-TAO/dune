/* ============ 沙丘 · p4b 视图：资产 / 预算 / 审判2.0（阿努比斯的天平） ============ */

/* ---------- 资产 ---------- */
function renderAssets(host){
  const a = totalAssetsNow();
  const goldRows = STORE.assets.gold, coinRows = STORE.assets.stablecoin;
  const goldCost = goldRows.reduce((s,r) => s + r.grams * r.pricePerGram, 0);
  const avgG = a.goldGrams > 0 ? goldCost / a.goldGrams : 0;
  const coinQty = coinRows.reduce((s,r) => s + Number(r.qty||0), 0);
  const coinCost = coinRows.reduce((s,r) => s + Number(r.qty||0) * Number(r.unitCost||0), 0);
  const gp = gramPrice(), up = usdtPrice();
  host.innerHTML = `
  <div class="card" style="margin-bottom:16px">
    <div class="vh"><h3>总资产 <b class="money" style="color:var(--accent)">${fmt(a.total)}</b></h3>
      <span class="tag-soft">克价 ${fmt(gp)} · USDT ${fmt(up)}</span></div>
    <div class="grid g3">
      <div><div class="stat-cap">现金账户</div><b class="money" style="font-size:18px">${fmt(a.cash)}</b></div>
      <div><div class="stat-cap">黄金 ${fmtG(a.goldGrams)}g</div><b class="money" style="font-size:18px">${fmt(a.goldVal)}</b></div>
      <div><div class="stat-cap">稳定币 ${fmt(coinQty)}</div><b class="money" style="font-size:18px">${fmt(coinQty*up)}</b></div>
    </div>
  </div>
  <div class="grid g3">
    <div class="card hover asset-card">
      <div class="ac-ico">现金</div>
      <div class="vh"><h3>现金账户</h3><button class="btn" data-add="acct" style="font-size:12.5px">＋ 账户</button></div>
      ${STORE.assets.accounts.length ? STORE.assets.accounts.map(acc => `
        <div class="hold-line"><div class="hl-main"><b>${esc(acc.name)}</b><small>手动余额</small></div>
        <span><b class="money">${fmt(acc.balance)}</b> <button class="icon-btn" data-editacct="${acc.id}">改</button> <button class="icon-btn del" data-delacct="${acc.id}">删</button></span></div>`).join('') :
        '<div class="empty">还没有现金账户</div>'}
    </div>
    <div class="card hover asset-card">
      <div class="ac-ico" style="color:var(--accent)">黄金</div>
      <div class="vh"><h3>黄金持仓</h3><button class="btn" data-add="gold" style="font-size:12.5px">＋ 买入金</button></div>
      ${a.goldGrams > 0 ? `
      <div class="kv"><span>总克重 / 平均克价</span><b class="money">${fmtG(a.goldGrams)}g / ${fmt(avgG)}</b></div>
      <div class="kv"><span>当前克价（${esc(STORE.priceCache.src||'手动')}）</span><b class="money">${fmt(gp)}</b></div>
      <div class="kv"><span>市值 / 浮盈亏</span><b class="money">${fmt(a.goldVal)} <span class="pct-chg ${a.goldVal>=goldCost?'up':'down'}">${goldCost>0?((a.goldVal-goldCost)/goldCost*100).toFixed(1)+'%':''}</span></b></div>` : ''}
      ${goldRows.length ? goldRows.map(r => `
        <div class="hold-line"><div class="hl-main"><b>${fmtG(r.grams)}g × ${fmt(r.pricePerGram)}</b><small>${r.date}${r.note?' · '+esc(r.note):''}</small></div>
        <span><b class="money">${fmt(r.grams*r.pricePerGram)}</b> <button class="icon-btn del" data-delgold="${r.id}">删</button></span></div>`).join('') : '<div class="empty">一克还没有，聚沙从第一克开始</div>'}
      <button class="btn ghost block" data-chart="gold" style="margin-top:10px;font-size:12.5px">📈 走势图（日K）</button>
      ${a.goldGrams>0?`<button class="btn ghost block" data-sell="gold" style="margin-top:10px;font-size:12.5px">卖出黄金（FIFO 减仓 + 记收入）</button>`:''}
    </div>
    <div class="card hover asset-card">
      <div class="ac-ico" style="color:var(--accent2)">U</div>
      <div class="vh"><h3>稳定币</h3><button class="btn" data-add="coin" style="font-size:12.5px">＋ 持仓</button></div>
      ${coinQty>0?`
      <div class="kv"><span>持有 / 成本</span><b class="money">${fmt(coinQty)} / ${fmt(coinCost)}</b></div>
      <div class="kv"><span>现值（USDT×${fmt(up)}）</span><b class="money">${fmt(coinQty*up)} <span class="pct-chg ${coinQty*up>=coinCost?'up':'down'}">${coinCost>0?((coinQty*up-coinCost)/coinCost*100).toFixed(1)+'%':''}</span></b></div>`:''}
      ${coinRows.length ? coinRows.map(r => `
        <div class="hold-line"><div class="hl-main"><b>${esc(r.coin)} ${fmt(r.qty)} × ${fmt(r.unitCost)}</b><small>${r.date}${r.note?' · '+esc(r.note):''}</small></div>
        <span><b class="money">${fmt(r.qty*r.unitCost)}</b> <button class="icon-btn del" data-delcoin="${r.id}">删</button></span></div>`).join('') : '<div class="empty">稳定币是沙丘里的压舱石</div>'}
      <button class="btn ghost block" data-chart="usdt" style="margin-top:10px;font-size:12.5px">📈 走势图（USDT/CNY 折线）</button>
      ${coinQty>0?`<button class="btn ghost block" data-sell="coin" style="margin-top:10px;font-size:12.5px">赎回稳定币（记收入）</button>`:''}
    </div>
  </div>
  <div class="stock-future" style="margin-top:16px">
    <b>股 票 端 口</b>架构已预留 —— 后续版本接入股票持仓（代码 / 股数 / 成本价），与金、币同塔同表。<br>
    届时无需换数据库，加一类资产即可。
  </div>`;
  bindAssetEvents(host);
}
function bindAssetEvents(host){
  host.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.add;
    if (k === 'acct'){
      const m = openModal('新增现金账户', `
        <div class="field"><label>账户名</label><input class="inp" id="acName" placeholder="如：钱包 / 招行卡"></div>
        <div class="field"><label>当前余额</label><input class="inp" id="acBal" type="number" step="0.01" placeholder="0.00"></div>`,
        `<button class="btn ghost" id="x">取消</button><button class="btn primary" id="ok">添加</button>`);
      m.querySelector('#x').addEventListener('click', closeModal);
      m.querySelector('#ok').addEventListener('click', () => {
        const name = m.querySelector('#acName').value.trim() || '现金账户';
        STORE.assets.accounts.push({id:uid(), name, balance: parseFloat(m.querySelector('#acBal').value)||0});
        save(); closeModal(); renderAssets(host); toast('账户已添加', 'ok'); DuneSFX.book();
      });
    } else if (k === 'gold'){
      const m = openModal('买入黄金', `
        <div class="field"><label>日期</label><input class="inp" type="date" id="gDate" value="${todayStr()}"></div>
        <div class="field"><label>克重（克）</label><input class="inp" id="gGrams" type="number" step="0.001" placeholder="如 5"></div>
        <div class="field"><label>成交克价（元/克）</label><input class="inp" id="gPrice" type="number" step="0.01" placeholder="如 ${fmt(gramPrice())}"></div>
        <div class="field"><label>备注（选填）</label><input class="inp" id="gNote" placeholder="如：招行积存金 / 周大福金条" maxlength="30"></div>`,
        `<button class="btn ghost" id="x">取消</button><button class="btn primary" id="ok">买入</button>`);
      m.querySelector('#x').addEventListener('click', closeModal);
      m.querySelector('#ok').addEventListener('click', () => {
        const g = parseFloat(m.querySelector('#gGrams').value), p = parseFloat(m.querySelector('#gPrice').value);
        if (!(g > 0) || !(p > 0)) return toast('克重与克价都要大于 0', 'bad');
        STORE.assets.gold.push({id:uid(), date: m.querySelector('#gDate').value || todayStr(), grams:g, pricePerGram:p, note: m.querySelector('#gNote').value.trim()});
        save(); closeModal(); renderAssets(host); toast('黄金 + ' + fmtG(g) + ' 克，塔又长高了', 'ok'); DuneSFX.pour();
      });
    } else if (k === 'coin'){
      const m = openModal('稳定币持仓', `
        <div class="field"><label>币种</label><select class="inp" id="cCoin"><option>USDT</option><option>USDC</option><option>DAI</option></select></div>
        <div class="field"><label>日期</label><input class="inp" type="date" id="cDate" value="${todayStr()}"></div>
        <div class="field"><label>数量（枚）</label><input class="inp" id="cQty" type="number" step="0.01" placeholder="如 500"></div>
        <div class="field"><label>成本单价（元/枚）</label><input class="inp" id="cCost" type="number" step="0.01" placeholder="如 7.24"></div>
        <div class="field"><label>备注（选填）</label><input class="inp" id="cNote" maxlength="30"></div>`,
        `<button class="btn ghost" id="x">取消</button><button class="btn primary" id="ok">添加持仓</button>`);
      m.querySelector('#x').addEventListener('click', closeModal);
      m.querySelector('#ok').addEventListener('click', () => {
        const q = parseFloat(m.querySelector('#cQty').value);
        if (!(q > 0)) return toast('数量需大于 0', 'bad');
        STORE.assets.stablecoin.push({id:uid(), date: m.querySelector('#cDate').value || todayStr(), coin: m.querySelector('#cCoin').value, qty:q, unitCost: parseFloat(m.querySelector('#cCost').value)||usdtPrice(), note: m.querySelector('#cNote').value.trim()});
        save(); closeModal(); renderAssets(host); toast('持仓已记录', 'ok'); DuneSFX.book();
      });
    }
  }));
  host.querySelectorAll('[data-delacct]').forEach(b => b.addEventListener('click', () => {
    confirmModal('删除账户', '仅删除账户记录，不影响流水。', () => { STORE.assets.accounts = STORE.assets.accounts.filter(x => x.id !== b.dataset.delacct); save(); renderAssets(host); }, '删除');
  }));
  host.querySelectorAll('[data-editacct]').forEach(b => b.addEventListener('click', () => {
    const acc = STORE.assets.accounts.find(x => x.id === b.dataset.editacct); if (!acc) return;
    const m = openModal('修改账户', `
      <div class="field"><label>账户名</label><input class="inp" id="eName" value="${esc(acc.name)}"></div>
      <div class="field"><label>余额</label><input class="inp" id="eBal" type="number" step="0.01" value="${acc.balance}"></div>`,
      `<button class="btn ghost" id="x">取消</button><button class="btn primary" id="ok">保存</button>`);
    m.querySelector('#x').addEventListener('click', closeModal);
    m.querySelector('#ok').addEventListener('click', () => { acc.name = m.querySelector('#eName').value.trim()||acc.name; acc.balance = parseFloat(m.querySelector('#eBal').value)||0; save(); closeModal(); renderAssets(host); });
  }));
  host.querySelectorAll('[data-delgold]').forEach(b => b.addEventListener('click', () => {
    confirmModal('删除买入记录', '删除该笔买入记录（如已实际卖出，建议用「卖出黄金」以 FIFO 减仓）。', () => { STORE.assets.gold = STORE.assets.gold.filter(x => x.id !== b.dataset.delgold); save(); renderAssets(host); }, '删除');
  }));
  host.querySelectorAll('[data-delcoin]').forEach(b => b.addEventListener('click', () => {
    confirmModal('删除持仓记录', '删除该笔稳定币持仓记录。', () => { STORE.assets.stablecoin = STORE.assets.stablecoin.filter(x => x.id !== b.dataset.delcoin); save(); renderAssets(host); }, '删除');
  }));
  const sellGold = host.querySelector('[data-sell="gold"]');
  if (sellGold) sellGold.addEventListener('click', () => {
    const gp = gramPrice();
    const m = openModal('卖出黄金（FIFO 减仓）', `
      <div class="field"><label>卖出克重</label><input class="inp" id="sg" type="number" step="0.001" placeholder="克"></div>
      <div class="field"><label>成交克价（元/克，当前基准 ${fmt(gp)}）</label><input class="inp" id="sp" type="number" step="0.01" value="${gp}"></div>
      <div class="pwd-meta">从最早的买入记录开始抵扣；同时记一笔「黄金卖出」收入到账本。</div>`,
      `<button class="btn ghost" id="x">取消</button><button class="btn primary" id="ok">卖出</button>`);
    m.querySelector('#x').addEventListener('click', closeModal);
    m.querySelector('#ok').addEventListener('click', () => {
      let g = parseFloat(m.querySelector('#sg').value), p = parseFloat(m.querySelector('#sp').value);
      if (!(g > 0) || !(p > 0)) return toast('克重与克价都要大于 0', 'bad');
      const total = STORE.assets.gold.reduce((s,r) => s + r.grams, 0);
      if (g > total + 1e-9) return toast('卖出克重超过持仓 ' + fmtG(total) + 'g', 'bad');
      const rows = STORE.assets.gold.slice().sort((a,b) => a.date < b.date ? -1 : 1);
      for (const r of rows){
        if (g <= 0) break;
        if (r.grams <= g){ g -= r.grams; STORE.assets.gold = STORE.assets.gold.filter(x => x.id !== r.id); }
        else { r.grams = Math.round((r.grams - g)*1000)/1000; g = 0; }
      }
      const amt = Math.round(parseFloat(m.querySelector('#sg').value)*p*100)/100;
      addTx({type:'income', cat:'gold', amount: amt, note: '黄金卖出 ' + fmtG(parseFloat(m.querySelector('#sg').value)) + 'g × ' + fmt(p), src:'gold-sell'});
      save(); closeModal(); renderAssets(host); toast('卖出完成，已记收入', 'ok'); DuneSFX.coin();
    });
  });
  const sellCoin = host.querySelector('[data-sell="coin"]');
  if (sellCoin) sellCoin.addEventListener('click', () => {
    const m = openModal('赎回稳定币', `
      <div class="field"><label>赎回数量（枚）</label><input class="inp" id="rq" type="number" step="0.01"></div>
      <div class="field"><label>到手单价（元/枚，当前 ${fmt(usdtPrice())}）</label><input class="inp" id="rp" type="number" step="0.01" value="${usdtPrice()}"></div>`,
      `<button class="btn ghost" id="x">取消</button><button class="btn primary" id="ok">赎回</button>`);
    m.querySelector('#x').addEventListener('click', closeModal);
    m.querySelector('#ok').addEventListener('click', () => {
      let q = parseFloat(m.querySelector('#rq').value), p = parseFloat(m.querySelector('#rp').value);
      if (!(q > 0) || !(p > 0)) return toast('数量与单价都要大于 0', 'bad');
      const total = STORE.assets.stablecoin.reduce((s,r) => s + r.qty, 0);
      if (q > total + 1e-9) return toast('超过持仓 ' + fmt(total), 'bad');
      const rows = STORE.assets.stablecoin.slice().sort((a,b) => a.date < b.date ? -1 : 1);
      for (const r of rows){
        if (q <= 0) break;
        if (r.qty <= q){ q -= r.qty; STORE.assets.stablecoin = STORE.assets.stablecoin.filter(x => x.id !== r.id); }
        else { r.qty = Math.round((r.qty - q)*100)/100; q = 0; }
      }
      const amt = Math.round(parseFloat(m.querySelector('#rq').value)*p*100)/100;
      addTx({type:'income', cat:'stable', amount: amt, note: '稳定币赎回 ' + fmt(parseFloat(m.querySelector('#rq').value)) + ' × ' + fmt(p), src:'coin-sell'});
      save(); closeModal(); renderAssets(host); toast('赎回完成，已记收入', 'ok'); DuneSFX.coin();
    });
  });
  host.querySelectorAll('[data-chart]').forEach(b => b.addEventListener('click', () => openTrendModal(b.dataset.chart)));
}

/* ---------- 预算 ---------- */
const BUDG = {m:''};
function renderBudget(host){
  if (!BUDG.m) BUDG.m = monthStr();
  const sm = monthSum(BUDG.m);
  const bud = STORE.budgets[BUDG.m] = STORE.budgets[BUDG.m] || {total:0, cats:{}};
  const catSpend = {};
  monthTx(BUDG.m).filter(t => t.type === 'expense').forEach(t => catSpend[t.cat] = (catSpend[t.cat]||0) + t.amount);
  const env = STORE.envelopes[BUDG.m] = STORE.envelopes[BUDG.m] || {must:0, save:0, invest:0, flex:0};
  const envSum = env.must + env.save + env.invest + env.flex;
  host.innerHTML = `
  <div class="card" style="margin-bottom:16px">
    <div class="vh"><div class="month-picker"><button id="bPrev">‹</button><span>${monthLabel(BUDG.m)}</span><button id="bNext">›</button></div></div>
    <div class="field"><label>本月总预算（元）</label><input class="inp money" id="bTotal" type="number" step="1" value="${bud.total||''}" placeholder="如 6000"></div>
    <div class="budget-bar">
      <div class="bb-top"><span>已支出 ${fmt(sm.exp)}</span><b>${bud.total>0?'预算 '+fmt(bud.total):'未设置'}</b></div>
      <div class="progress"><i class="${sm.exp>bud.total&&bud.total>0?'over':sm.exp/bud.total>=.8&&bud.total>0?'near':''}" style="width:${bud.total>0?Math.min(100,sm.exp/bud.total*100):0}%"></i></div>
    </div>
    ${bud.total>0?`<div style="font-size:12px;color:var(--ink3)">${sm.exp>bud.total?'已超预算 '+fmt(sm.exp-bud.total)+' 元 · 大额消费先过「沙丘审判」':'剩余可用 '+fmt(bud.total-sm.exp)+' 元'}</div>`:''}
  </div>
  <div class="card" style="margin-bottom:16px">
    <div class="vh"><h3>分类预算</h3><span class="tag-soft">超 80% 变黄 · 超支变红</span></div>
    ${EXPENSE_CATS.map(c => {
      const limit = bud.cats[c.id] || 0;
      const spend = catSpend[c.id] || 0;
      const w = limit > 0 ? Math.min(100, spend/limit*100) : 0;
      const tone = limit>0 && spend>limit ? 'over' : limit>0 && spend/limit>=.8 ? 'near' : '';
      return `<div class="budget-bar">
        <div class="bb-top"><span style="display:flex;align-items:center;gap:7px"><i style="width:9px;height:9px;border-radius:3px;background:${c.color};display:inline-block"></i>${c.name}</span>
          <b class="money">${fmt(spend)}${limit>0?' / '+fmt(limit):''}</b></div>
        <div class="progress"><i class="${tone}" style="width:${w}%"></i></div>
        <div style="display:flex;gap:8px;margin-top:6px;align-items:center">
          <input class="inp money" data-cat="${c.id}" type="number" step="1" value="${limit||''}" placeholder="限额" style="width:110px;padding:6px 10px;font-size:12.5px">
          ${spend>limit&&limit>0?`<button class="btn danger" data-gojudge="${c.id}" style="font-size:11px;padding:4px 10px">超了？去审判</button>`:''}
        </div></div>`;
    }).join('')}
  </div>
  <div class="card">
    <div class="vh"><h3>四信封 · 给每笔钱一个任务</h3><span class="tag-soft">本月收入 ${fmt(sm.inc)}</span></div>
    <div class="envelope-grid">
      ${ENVELOPES.map(e => `<div class="env-card">
        <span class="ec-dot" style="background:${e.dot}"></span><b>${e.name}</b><small>${e.desc}</small>
        <div class="env-input"><input data-env="${e.id}" type="number" step="0.01" value="${env[e.id]||''}" placeholder="0"><span>元</span></div>
      </div>`).join('')}
    </div>
    <div style="margin-top:12px;font-size:12.5px;color:${Math.abs(envSum-sm.inc)<0.5?'var(--ok)':'var(--warn)'}">
      已分配 ${fmt(envSum)} / 收入 ${fmt(sm.inc)} ${Math.abs(envSum-sm.inc)<0.5?'· 每一分钱都有任务':'· 未分完（不强制，分满更踏实）'}
    </div>
  </div>`;
  host.querySelector('#bPrev').addEventListener('click', () => { BUDG.m = monthKeyOffset(BUDG.m, -1); renderBudget(host); });
  host.querySelector('#bNext').addEventListener('click', () => { BUDG.m = monthKeyOffset(BUDG.m, 1); renderBudget(host); });
  host.querySelector('#bTotal').addEventListener('change', e => { bud.total = parseFloat(e.target.value)||0; save(); renderBudget(host); });
  host.querySelectorAll('[data-cat]').forEach(i => i.addEventListener('change', e => { bud.cats[e.target.dataset.cat] = parseFloat(e.target.value)||0; save(); renderBudget(host); }));
  host.querySelectorAll('[data-env]').forEach(i => i.addEventListener('change', e => { env[e.target.dataset.env] = parseFloat(e.target.value)||0; save(); renderBudget(host); }));
  host.querySelectorAll('[data-gojudge]').forEach(b => b.addEventListener('click', () => { JUDGE.prefillCat = b.dataset.gojudge; go('judge'); }));
}

/* ================================================================
   沙丘审判 2.0 · 阿努比斯的天平（五维评价体系）
   ================================================================ */
function scoreRingSvg(score){
  const R = 36, C = 2*Math.PI*R, frac = Math.max(0, Math.min(100, score))/100;
  const color = score >= 70 ? 'var(--ok)' : score >= 45 ? 'var(--warn)' : 'var(--bad)';
  return `<svg width="86" height="86" viewBox="0 0 86 86">
    <circle cx="43" cy="43" r="${R}" fill="none" stroke="var(--panel2)" stroke-width="9"/>
    <circle cx="43" cy="43" r="${R}" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round"
      stroke-dasharray="${Math.max(0,frac*C-2)} ${C}" transform="rotate(-90 43 43)" style="transition:stroke-dasharray .7s"/>
    </svg><div class="jsr-num" style="color:${color}">${Math.round(score)}</div>`;
}

const ANUBIS_IMG = 'data:image/jpeg;base64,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';
/* 阿努比斯精细建模（正面立像，viewBox 200x330）：
   分层结构——背光光环 / 双耳（外耳+内耳廓）/ 头部（窄长吻+下颌线+眉弓）
   / 杏仁眼（虹膜+高光）/ usekh 宽颈圈（三色扇形条纹带）/ 胸前饰带
   / 肩臂 / was 权杖（兽头+三叉底座）/ 腰带裙摆 —— 渐变+投影+高光三段层次 */
const ANUBIS_SVG = `
<svg viewBox="0 0 200 330" class="anubis-svg" aria-label="审判官阿努比斯">
  <defs>
    <linearGradient id="anuGold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f8e2a0"/><stop offset=".4" stop-color="#e8b04b"/><stop offset=".75" stop-color="#c98a2a"/><stop offset="1" stop-color="#8f7cf0"/>
    </linearGradient>
    <linearGradient id="anuGold2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f3d38a"/><stop offset="1" stop-color="#a87b22"/>
    </linearGradient>
    <radialGradient id="anuHalo" cx=".5" cy=".38" r=".55">
      <stop offset="0" stop-color="rgba(243,211,138,.30)"/><stop offset="1" stop-color="rgba(243,211,138,0)"/>
    </radialGradient>
    <linearGradient id="anuCollar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4c86c8"/><stop offset=".5" stop-color="#2a5a98"/><stop offset="1" stop-color="#1d3a66"/>
    </linearGradient>
    <filter id="anuGlow"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="anuSoft"><feGaussianBlur stdDeviation="1.1"/></filter>
  </defs>
  <!-- 背光光环（放射细线） -->
  <g opacity=".8">
    <circle cx="100" cy="86" r="72" fill="url(#anuHalo)"/>
    ${Array.from({length:16}, (_, i) => { const a = i * Math.PI * 2 / 16; const x1 = 100 + Math.cos(a)*76, y1 = 86 + Math.sin(a)*76, x2 = 100 + Math.cos(a)*90, y2 = 86 + Math.sin(a)*90; return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="rgba(243,211,138,.30)" stroke-width="1.1"/>`; }).join('')}
  </g>
  <g filter="url(#anuGlow)">
    <!-- 左耳（外廓+内耳） -->
    <path d="M52 18 Q44 34 50 62 Q52 70 58 64 Q66 40 64 26 Q60 14 52 18 Z" fill="url(#anuGold2)"/>
    <path d="M55 24 Q51 36 54 52 Q56 58 59 54 Q63 38 61 28 Q58 20 55 24 Z" fill="rgba(11,14,23,.55)"/>
    <!-- 右耳 -->
    <path d="M148 18 Q156 34 150 62 Q148 70 142 64 Q134 40 136 26 Q140 14 148 18 Z" fill="url(#anuGold2)"/>
    <path d="M145 24 Q149 36 146 52 Q144 58 141 54 Q137 38 139 28 Q142 20 145 24 Z" fill="rgba(11,14,23,.55)"/>
    <!-- 头部：宽颅顶 + 眉弓 + 窄长吻 + 下颌 -->
    <path d="M62 34 Q100 18 138 34 Q146 46 142 62 Q136 74 128 80 L128 96 Q118 108 112 118 Q106 128 100 130 Q94 128 88 118 Q82 108 72 96 L72 80 Q64 74 58 62 Q54 46 62 34 Z" fill="url(#anuGold)"/>
    <!-- 吻部高光（鼻梁两侧明暗） -->
    <path d="M92 76 Q100 72 108 76 Q106 92 100 118 Q94 92 92 76 Z" fill="rgba(255,244,214,.28)" filter="url(#anuSoft)"/>
    <path d="M84 88 Q90 84 94 88 Q92 100 88 110 Q84 100 84 88 Z" fill="rgba(0,0,0,.14)"/>
    <path d="M116 88 Q110 84 106 88 Q108 100 112 110 Q116 100 116 88 Z" fill="rgba(0,0,0,.14)"/>
    <!-- 杏仁眼（虹膜+高光） -->
    <ellipse cx="80" cy="62" rx="9" ry="5.6" fill="#f8f2e0"/>
    <ellipse cx="80" cy="62" rx="6.2" ry="4.2" fill="#c9821e"/>
    <ellipse cx="80" cy="61" rx="3" ry="2.2" fill="#0b0e17"/>
    <circle cx="77.5" cy="59.5" r="1.3" fill="#fff"/>
    <ellipse cx="120" cy="62" rx="9" ry="5.6" fill="#f8f2e0"/>
    <ellipse cx="120" cy="62" rx="6.2" ry="4.2" fill="#c9821e"/>
    <ellipse cx="120" cy="61" rx="3" ry="2.2" fill="#0b0e17"/>
    <circle cx="117.5" cy="59.5" r="1.3" fill="#fff"/>
    <!-- usekh 宽颈圈（三层扇形条纹） -->
    <path d="M58 128 Q100 108 142 128 Q146 140 148 152 Q100 168 52 152 Q54 140 58 128 Z" fill="url(#anuGold2)"/>
    <path d="M62 132 Q100 114 138 132 Q140 140 141 147 Q100 162 59 147 Q60 140 62 132 Z" fill="url(#anuCollar)"/>
    <path d="M66 136 Q100 120 134 136 Q135 142 136 147 Q100 158 64 147 Q65 142 66 136 Z" fill="#b8452c" opacity=".82"/>
    <path d="M70 140 Q100 126 130 140 Q100 150 70 140 Z" fill="rgba(243,211,138,.75)"/>
    <circle cx="100" cy="132" r="4.2" fill="#e8b04b" stroke="rgba(11,14,23,.5)" stroke-width="1"/>
    <circle cx="100" cy="132" r="1.6" fill="#b8452c"/>
    <!-- 肩与胸（宽袍） -->
    <path d="M46 152 Q100 128 154 152 Q168 172 162 236 Q160 262 100 274 Q40 262 38 236 Q32 172 46 152 Z" fill="url(#anuGold)"/>
    <!-- 胸前饰带（交叉圣带） -->
    <path d="M74 158 Q100 176 126 158 Q124 190 100 206 Q76 190 74 158 Z" fill="url(#anuCollar)" opacity=".9"/>
    <path d="M74 158 Q100 176 126 158 Q124 190 100 206 Q76 190 74 158 Z" fill="none" stroke="rgba(243,211,138,.8)" stroke-width="1.4"/>
    <!-- 饰带同心纹 -->
    <path d="M82 166 Q100 180 118 166" fill="none" stroke="rgba(243,211,138,.65)" stroke-width="1.2"/>
    <path d="M86 176 Q100 188 114 176" fill="none" stroke="rgba(243,211,138,.5)" stroke-width="1"/>
    <!-- 腰带与裙摆 -->
    <path d="M50 226 Q100 210 150 226 Q100 246 50 226 Z" fill="#b8452c" opacity=".85"/>
    <path d="M52 238 Q100 226 148 238 Q146 262 100 276 Q54 262 52 238 Z" fill="url(#anuGold2)"/>
    <path d="M54 244 Q100 232 146 244 M56 252 Q100 242 144 252 M58 260 Q100 250 142 260" fill="none" stroke="rgba(11,14,23,.28)" stroke-width="1.1"/>
    <!-- was 权杖（右侧竖握：兽头 + 长杆 + 三叉底座） -->
    <g>
      <rect x="164" y="196" width="5.5" height="98" rx="2.4" fill="url(#anuGold2)"/>
      <path d="M158 196 Q166 178 178 188 Q180 196 172 200 Q164 204 158 196 Z" fill="url(#anuGold2)"/>
      <circle cx="168" cy="184" r="3.4" fill="#0b0e17"/>
      <path d="M178 190 Q186 194 182 202 Q176 204 174 198 Z" fill="url(#anuGold2)"/>
      <path d="M164 292 L160 306 M166.5 292 L166.5 308 M169 292 L173 306" stroke="url(#anuGold2)" stroke-width="3" stroke-linecap="round"/>
      <circle cx="166.5" cy="192" r="1.6" fill="rgba(255,244,214,.9)"/>
    </g>
    <!-- 左臂持钩连枷（简化弧形） -->
    <path d="M50 168 Q36 190 44 216 Q52 226 58 218 Q54 196 62 174 Z" fill="url(#anuGold2)"/>
    <circle cx="50" cy="222" r="5.5" fill="url(#anuGold2)"/>
    <!-- 底座祭坛 -->
    <path d="M40 288 Q100 274 160 288 L154 306 Q100 318 46 306 Z" fill="url(#anuCollar)" opacity=".92"/>
    <path d="M44 294 Q100 282 156 294" fill="none" stroke="rgba(243,211,138,.7)" stroke-width="1.3"/>
    <path d="M52 300 Q100 290 148 300" fill="none" stroke="rgba(243,211,138,.45)" stroke-width="1"/>
  </g>
</svg>`;

/* 天平舞台（物品端 vs 黄金端）：buy → 物品端（左）下沉 = 负角；swap → 黄金端（右）下沉 = 正角 */
function balanceSvg(itemName, goldGram, verdict){
  const angle = verdict === 'buy' ? -9 : verdict === 'swap' ? 11 : 3;
  const goldLabel = fmtG(goldGram) + 'g';
  const light = STORE.settings.theme === 'dawn' || STORE.settings.theme === 'louvre';
  return `
  <div class="balance-stage">
    <div style="position:relative;flex:none">
      ${light ? ANUBIS_SVG : '<img src="' + ANUBIS_IMG + '" alt="审判官阿努比斯" class="anubis-img">'}
      <div class="anubis-cap">阿努比斯 · 秤心者</div>
    </div>
    <div class="balance-body">
      <svg viewBox="0 0 340 210" class="balance-svg">
        <defs>
          <linearGradient id="beamG" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#8f7cf0"/><stop offset=".5" stop-color="#f3d38a"/><stop offset="1" stop-color="#e8b04b"/>
          </linearGradient>
          <linearGradient id="goldG2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#f3d38a"/><stop offset="1" stop-color="#c98a2a"/>
          </linearGradient>
        </defs>
        <path d="M100 205 Q170 178 240 205 Z" fill="url(#goldG2)" opacity=".35"/>
        <rect x="164" y="52" width="12" height="130" rx="5" fill="url(#beamG)"/>
        <circle cx="170" cy="46" r="7" fill="#f3d38a"/>
        <g id="beamGroup" class="beam-group" style="transform-origin:170px 46px;transform:rotate(${angle}deg);transition:transform 1.2s cubic-bezier(.22,1,.36,1);">
          <rect x="60" y="42" width="220" height="9" rx="4.5" fill="url(#beamG)"/>
          <line x1="86" y1="49" x2="86" y2="96" stroke="#b9b4c8" stroke-width="1.6"/>
          <line x1="60" y1="49" x2="86" y2="96" stroke="#b9b4c8" stroke-width="1.2" opacity=".5"/>
          <line x1="112" y1="49" x2="86" y2="96" stroke="#b9b4c8" stroke-width="1.2" opacity=".5"/>
          <line x1="254" y1="49" x2="254" y2="96" stroke="#b9b4c8" stroke-width="1.6"/>
          <line x1="228" y1="49" x2="254" y2="96" stroke="#b9b4c8" stroke-width="1.2" opacity=".5"/>
          <line x1="280" y1="49" x2="254" y2="96" stroke="#b9b4c8" stroke-width="1.2" opacity=".5"/>
        </g>
        <g id="panItem">
          <path d="M56 96 Q86 112 116 96 L106 82 Q86 92 66 82 Z" fill="var(--panel2)" stroke="var(--panel-bd)"/>
        </g>
        <g id="panGold">
          <path d="M224 96 Q254 112 284 96 L274 82 Q254 92 234 82 Z" fill="var(--panel2)" stroke="var(--panel-bd)"/>
          <circle cx="248" cy="90" r="4" fill="url(#goldG2)"/>
          <circle cx="256" cy="92" r="4" fill="url(#goldG2)"/>
          <circle cx="252" cy="84" r="3.4" fill="#f3d38a"/>
          <circle cx="260" cy="86" r="3" fill="#e8b04b"/>
        </g>
      </svg>
      <div class="balance-item-tag">${esc(itemName.slice(0,10))}</div>
      <div class="balance-gold-tag">≈ ${goldLabel} 黄金</div>
    </div>
  </div>
  <div class="balance-cmd">天平以现货黄金计重：${fmt(gramPrice())} 元/克 · 物品一端是你的欲望，金端是你的塔</div>`;
}

/* 五维打分：本地透明引擎 v2 */
function judgeLocalV2(input){
  const {price, catId, purpose, reason, season, durability, emotion, priceCmp, urgent, usageTimes} = input;
  const m = monthStr(), sm = monthSum(m), bud = STORE.budgets[m], gp = gramPrice();
  const dims = [];
  const facts = [];

  /* D1 财务底盘 30% */
  {
    let s = 0; const f = [];
    const catLimit = bud && bud.cats && bud.cats[catId] || 0;
    const catSpend = monthTx(m).filter(t => t.type==='expense' && t.cat===catId).reduce((s,t)=>s+t.amount,0);
    let budgetLeft = null;
    if (catLimit > 0) budgetLeft = catLimit - catSpend;
    else if (bud && bud.total > 0) budgetLeft = bud.total - sm.exp;
    if (budgetLeft === null){ s += 50; f.push('未设预算（中性）'); }
    else if (budgetLeft >= price*2){ s += 100; f.push('余量 ' + fmt(budgetLeft) + ' 元，宽裕'); }
    else if (budgetLeft >= price){ s += 82; f.push('余量 ' + fmt(budgetLeft) + ' 元，够但紧'); }
    else if (budgetLeft > 0){ s += 38; f.push('仅剩 ' + fmt(budgetLeft) + ' 元'); }
    else { s += 6; f.push('已超 ' + fmt(-budgetLeft) + ' 元'); }
    const rate = sm.inc > 0 ? sm.net / sm.inc : 0;
    if (sm.inc <= 0){ s += 40; f.push('本月无收入记录'); }
    else if (rate > .4) { s += 100; f.push('结余率 ' + (rate*100).toFixed(0) + '%（优）'); }
    else if (rate > .3) { s += 84; f.push('结余率 ' + (rate*100).toFixed(0) + '%（良）'); }
    else if (rate > .15){ s += 64; f.push('结余率 ' + (rate*100).toFixed(0) + '%（中）'); }
    else if (rate > 0)  { s += 34; f.push('结余率 ' + (rate*100).toFixed(0) + '%（薄）'); }
    else { s += 4; f.push('本月入不敷出'); }
    const months = [1,2,3].map(k => monthKeyOffset(m, -k));
    const hist = months.map(mm => monthTx(mm).filter(t=>t.type==='expense'&&t.cat===catId).reduce((s2,t)=>s2+t.amount,0)).filter(v=>v>0);
    if (hist.length === 0){ s += 50; f.push('近 3 月无同类消费'); }
    else {
      const avg = hist.reduce((x,v)=>x+v,0)/hist.length;
      if (catSpend + price <= avg){ s += 100; f.push('含此笔未超 3 月均值 ' + fmt(avg)); }
      else if (catSpend + price <= avg*1.5){ s += 55; f.push('超 3 月均值 ' + ((catSpend+price)/avg*100-100).toFixed(0) + '%'); }
      else { s += 12; f.push('远超均值 ' + ((catSpend+price)/avg*100-100).toFixed(0) + '%'); }
    }
    dims.push({name:'财务底盘', score:Math.round(s/3), detail:f.join('；'), src:'Thaler·心理账户(1985)'});
  }

  /* D2 质价比 25% */
  {
    let s = 0; const f = [];
    const durScore = {long:100, mid:70, short:30}[durability] || 70;
    s += durScore * .45;
    f.push({long:'材质耐用（可穿多年）', mid:'材质一般（一两年损耗）', short:'易耗品（几次就坏/过时）'}[durability]);
    if (usageTimes && usageTimes >= 5){
      const perUse = price / usageTimes;
      s += perUse <= 3 ? 55 : perUse <= 10 ? 45 : perUse <= 30 ? 28 : 12;
      f.push('次用成本 ≈ ' + perUse.toFixed(1) + ' 元/次（按 ' + usageTimes + ' 次计）');
    } else { s += 22; f.push('未填使用次数（中性）'); }
    if (priceCmp === 'lower'){ s += 15; f.push('已比价：低于市价'); }
    else if (priceCmp === 'fair'){ s += 8; f.push('与市价持平'); }
    else { s -= 4; f.push('没比过价 / 溢价'); }
    const d2 = Math.max(0, Math.min(100, Math.round(s)));
    dims.push({name:'质价比', score:d2, detail:f.join('；'), src:'Zeithaml·感知价值(1988)'});
  }

  /* D3 季节契合 15% */
  {
    let s = 0, note = '';
    if (season === 'now'){ s = 100; note = '当季刚需：马上用得上，效用高'; }
    else if (season === 'all'){ s = 72; note = '常年通用，不受季节影响'; }
    else if (season === 'offbuy'){ s = 58; note = '反季折扣：折扣真实，但资金占用到换季 + 款式风险'; }
    else { s = 18; note = '当季反常：这个季节用不上（效用打折）'; }
    dims.push({name:'季节契合', score:s, detail:note, src:'季节性消费研究'});
  }

  /* D4 情绪状态 15% */
  {
    let s = 0, note = '';
    if (emotion === 'calm'){ s = 100; note = '平静理性：想清楚了（冲动风险低）'; }
    else if (emotion === 'tired'){ s = 45; note = '心累想犒劳：自我损耗状态，冲动阈值最低（建议先休息再决定）'; }
    else if (emotion === 'excited'){ s = 14; note = '兴奋上头：冲动购买高危（纯冲动型）'; }
    else { s = 10; note = '刚被种草：刺激冲动型，建议 72 小时冷静期后回访'; }
    if (urgent === 'now') s -= 8;
    else if (urgent === 'week') s -= 3;
    else s += 4;
    if (reason){
      const utilWords = /(需要|上班|通勤|旧了|坏了|穿破|换季|实用|正好|够用|必须要)/.test(reason);
      const joyWords = /(想要|好看|限量|种草|主播|喜欢|冲动|照片|拍照|氛围|颜值)/.test(reason);
      if (utilWords && !joyWords){ s += 6; note += '；理由偏实用'; }
      else if (joyWords && !utilWords){ s -= 6; note += '；理由偏享乐'; }
    }
    const d4 = Math.max(0, Math.min(100, Math.round(s)));
    dims.push({name:'情绪状态', score:d4, detail:note, src:'冲动购买三型·自我损耗·冷静期研究'});
  }

  /* D5 机会成本 15% */
  let goldScen;
  {
    const gram = gp > 0 ? price / gp : 0;
    let s = 100, note = '';
    if (purpose === 'durable'){ s = 88; note = '耐用品有残值，机会成本打折'; }
    else if (purpose === 'daily'){ s = 74; note = '日常必需，勉强可计'; }
    else { s = 40; note = '纯享乐：折旧趋零，克重全额计重'; }
    if (gram >= 3){ s -= 10; note += '；折 ' + fmtG(gram) + ' 克金，量级可观'; }
    goldScen = [3,5,8].map(r => price * Math.pow(1 + r/100, 10));
    dims.push({name:'机会成本', score:Math.max(0,Math.min(100,s)), detail:note + '。若换金：5% 情景 10 年 ≈ ' + fmt(goldScen[1]) + ' 元（情景推演非承诺）', src:'积沙成塔·现货计重'});
  }

  /* 综合 */
  let total = 0;
  DIMENSIONS.forEach(d => { const hit = dims.find(x => x.name === d.name); if (hit) total += hit.score * d.weight / 100; });
  const score = Math.round(Math.max(0, Math.min(100, total)));
  let verdict = score >= 70 ? 'buy' : score >= 45 ? 'wait' : 'swap';
  const gram = gp > 0 ? price / gp : 0;
  if (purpose === 'joy' && gram >= 2 && verdict === 'buy'){ verdict = 'wait'; dims.push({name:'两分法', score:50, detail:'享乐大额 + 可折 2g 金 → 降级为等一等', src:'值不值方法论'}); }
  let advice;
  if (verdict === 'buy') advice = '预算与结余撑得住，质价比与季节都合适——这笔钱花得其所。撒沙成路，快乐记账。';
  else if (verdict === 'wait') advice = '风未起时：天平仍在摇摆。放进「可以等」清单 72 小时（冷静期研究显示冲动会自己退潮），之后还想要再回来审判。';
  else advice = '聚沙成塔更划算：' + fmt(price) + ' 元折 ' + fmtG(gram) + ' 克金，按 5% 情景 10 年 ≈ ' + fmt(goldScen[1]) + ' 元。天平向黄金倾斜——若非必需，换成金子放进塔里。';
  facts.push(['折算克重', fmtG(gram) + ' 克金（按 ' + fmt(gp) + ' 元/克）']);
  return {score, verdict, dims, facts, gram, goldScen, advice};
}

/* 大模型轨道（审判理由第二意见） */
async function judgeLLM(ctx, panelEl){
  const L = STORE.settings.llm;
  if (!L.enabled || !L.baseUrl || !L.apiKey){ panelEl.innerHTML = '<div class="pwd-meta">未配置大模型（设置 → 大模型轨道）——本地五维引擎已独立完成审判</div>'; return; }
  panelEl.innerHTML = '<div class="ai-loading"><div class="spin"></div>阿努比斯正在咨询 AI 冠军…</div>';
  const url = L.baseUrl.replace(/\/+$/, '') + '/chat/completions';
  const factsText = ctx.dims.map(d => d.name + '：' + d.score + '分（' + d.detail + '）').join('\n') + '\n' + ctx.facts.map(f => f[0] + '：' + f[1]).join('\n');
  const sys = '你是「沙丘」记账应用的购物审判顾问。用户描述一笔想买的商品与购买理由，你收到本地透明五维计算（财务底盘/质价比/季节契合/情绪状态/机会成本）。只依据这些数字判断，不得编造或更改数字。用不超过 180 字中文给出：1) 值不值得买的一句话结论（结合他的理由说得具体）；2) 与「直接买积存金」的对比；3) 一条可执行建议。语气克制、不说教。';
  const user = `商品：${ctx.item}（分类：${ctx.catName}）\n价格：${ctx.price} 元\n用途：${ctx.purposeName}\n季节：${ctx.seasonName}\n情绪：${ctx.emotionName}\n紧迫度：${ctx.urgentName}\n购买理由（用户原话）：${ctx.reason || '（未填写）'}\n本地五维量化（勿改动数字）：\n${factsText}\n本地综合评分：${ctx.score}/100（判定：${ctx.verdictName}）`;
  try {
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 25000);
    const resp = await fetch(url, {method:'POST', signal: ctl.signal,
      headers:{'Content-Type':'application/json', 'Authorization':'Bearer ' + L.apiKey},
      body: JSON.stringify({model: L.model || 'gpt-4o-mini', messages:[{role:'system', content:sys},{role:'user', content:user}], temperature:0.3, max_tokens:450})});
    clearTimeout(tm);
    const j = await resp.json();
    const txt = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (!txt) throw 0;
    panelEl.innerHTML = `<div class="ai-body">${esc(txt.trim()).replace(/\n/g,'<br>')}</div><div class="pwd-meta" style="margin-top:8px">以上由大模型生成，仅基于本地计算事实 · ${esc(L.model||'')}</div>`;
  } catch(e){
    panelEl.innerHTML = '<div class="pwd-meta">AI 冠军不可达（检查配置 / 网络），本地五维引擎结论照常生效。</div>';
  }
}

/* ---------- 审判视图（v2） ---------- */
const JUDGE = {prefillCat:'', lastCtx:null};
function renderJudge(host){
  const catId = JUDGE.prefillCat || 'shop'; JUDGE.prefillCat = '';
  host.innerHTML = `
  <div class="card" style="margin-bottom:16px">
    <div class="vh"><h3>买前审判 · 阿努比斯的天平</h3><span class="tag-soft">五维透明计算 + 天平现货计重</span></div>
    <div class="grid g2">
      <div class="field"><label>想买什么</label><input class="inp" id="jItem" placeholder="如：一件冬天的大衣 / 一双跑鞋" maxlength="40"></div>
      <div class="field"><label>价格（元）</label><input class="inp money" id="jPrice" type="number" step="0.01" placeholder="如 1200"></div>
      <div class="field"><label>归类</label><select class="inp" id="jCat">${EXPENSE_CATS.map(c=>`<option value="${c.id}" ${c.id===catId?'selected':''}>${c.name}</option>`).join('')}</select></div>
      <div class="field"><label>用途自评（两分法）</label><select class="inp" id="jPurpose">${PURPOSE_OPTS.map(o=>`<option value="${o.v}">${o.t}</option>`).join('')}</select></div>
      <div class="field"><label>季节契合</label><select class="inp" id="jSeason">${SEASON_OPTS.map(o=>`<option value="${o.v}">${o.t}</option>`).join('')}</select></div>
      <div class="field"><label>材质耐久</label><select class="inp" id="jDur">${DURABILITY_OPTS.map(o=>`<option value="${o.v}">${o.t}</option>`).join('')}</select></div>
      <div class="field"><label>预计使用次数</label><input class="inp money" id="jUsage" type="number" step="1" placeholder="如 200（次用成本=价格÷次数）"></div>
      <div class="field"><label>比价情况</label><select class="inp" id="jPriceCmp">${PRICE_CMP_OPTS.map(o=>`<option value="${o.v}">${o.t}</option>`).join('')}</select></div>
      <div class="field"><label>此刻的情绪（诚实选）</label><select class="inp" id="jEmotion">${EMOTION_OPTS.map(o=>`<option value="${o.v}">${o.t}</option>`).join('')}</select></div>
      <div class="field"><label>紧迫度</label><select class="inp" id="jUrgent">
        <option value="later">可以等（冷静期）</option>
        <option value="week">本周内要用</option>
        <option value="now">今天就想要</option>
      </select></div>
    </div>
    <div class="field"><label>充分说说你的理由 —— 为什么想买？</label>
      <textarea class="inp" id="jReason" rows="3" maxlength="300" placeholder="例如：冬天通勤没有厚外套，旧的起球了；单位着装要求……阿努比斯会认真读"></textarea></div>
    <button class="btn primary block" id="jGo" style="margin-top:4px">开 始 审 判</button>
  </div>
  <div id="jResult"><div class="card" style="text-align:center;padding:36px 20px">
    <div style="font-size:15.5px;font-weight:800;letter-spacing:3px;color:var(--ink2)">天平将在这里立起</div>
    <div style="font-size:12.5px;color:var(--ink3);margin-top:10px;line-height:2">填好单子与理由 →「开始审判」<br>阿努比斯的天平 · 五维评分 · 判决印章将出现在这里</div>
  </div></div>
  <div class="card" style="margin-top:16px">
    <div class="vh"><h3>审判历史</h3>${STORE.judgments.length?`<span class="tag-soft">${STORE.judgments.length} 次 · 劝住冲动 ${STORE.judgments.filter(j=>j.verdict!=='buy').length} 次</span>`:''}</div>
    ${STORE.judgments.length ? STORE.judgments.slice().reverse().slice(0,12).map(j => `
      <div class="hold-line"><div class="hl-main"><b>${esc(j.item)} · ${fmt(j.price)} 元</b>
      <small>${new Date(j.ts).toLocaleString('zh-CN')} · 判决「${j.verdict==='buy'?'撒沙成路':j.verdict==='wait'?'风未起时':'聚沙成塔'}」· ${j.score} 分 · 当时克价 ${fmt(j.goldPrice||gramPrice())}</small></div>
      <span class="pill ${j.verdict==='buy'?'ok':j.verdict==='wait'?'warn':''}">${j.verdict==='buy'?'值得买':j.verdict==='wait'?'再等等':'换金'}</span></div>`).join('') :
      '<div class="empty">每一次审判都会留档：当时金价、五维状态、理由与判决</div>'}
  </div>`;
  host.querySelector('#jGo').addEventListener('click', () => runJudge(host));
}
function runJudge(host){
  const item = host.querySelector('#jItem').value.trim();
  const price = parseFloat(host.querySelector('#jPrice').value);
  const catId = host.querySelector('#jCat').value;
  const purpose = host.querySelector('#jPurpose').value;
  const season = host.querySelector('#jSeason').value;
  const durability = host.querySelector('#jDur').value;
  const usageTimes = parseInt(host.querySelector('#jUsage').value) || null;
  const priceCmp = host.querySelector('#jPriceCmp').value;
  const emotion = host.querySelector('#jEmotion').value;
  const urgent = host.querySelector('#jUrgent').value;
  const reason = host.querySelector('#jReason').value.trim();
  if (!item) return toast('先说想买什么', 'warn');
  if (!(price > 0)) return toast('价格要大于 0', 'bad');
  const r = judgeLocalV2({price, catId, purpose, reason, season, durability, emotion, priceCmp, urgent, usageTimes});
  const v = VERDICTS[r.verdict];
  const ctx = {item, price, catId, catName:catInfo(catId).name, purpose, reason,
    purposeName:(PURPOSE_OPTS.find(o=>o.v===purpose)||{}).t,
    seasonName:(SEASON_OPTS.find(o=>o.v===season)||{}).t,
    emotionName:(EMOTION_OPTS.find(o=>o.v===emotion)||{}).t,
    urgentName:{later:'可以等',week:'本周内',now:'今天就想要'}[urgent],
    score:r.score, verdict:r.verdict, verdictName:{buy:'撒沙成路',wait:'风未起时',swap:'聚沙成塔'}[r.verdict], dims:r.dims, facts:r.facts};
  STORE.judgments.push({id:uid(), ts:Date.now(), item, price, cat:catId, purpose, reason, score:r.score, verdict:r.verdict, goldGram:r.gram, goldPrice:gramPrice()});
  save();
  const res = document.getElementById('jResult');
  res.innerHTML = `
  <div class="judge-verdict ${v.cls}" style="animation:pop .5s">
    ${balanceSvg(item, r.gram, r.verdict)}
    <div class="jv-stamp" style="margin-top:8px">${v.text}</div>
    <div style="font-size:13px;color:var(--ink2);margin-top:10px">${v.hint} · 综合 ${r.score} 分</div>
    <div style="display:flex;justify-content:center;margin:14px 0 4px"><div class="judge-score-ring" style="position:relative;width:86px;height:86px">${scoreRingSvg(r.score)}</div></div>
    <div style="font-size:13.5px;line-height:1.8;max-width:560px;margin:6px auto 0;color:var(--ink2)">${r.advice}</div>
    <div class="ai-panel" id="jAi" style="text-align:left"></div>
    <div style="display:flex;gap:10px;margin-top:16px;justify-content:center;flex-wrap:wrap">
      ${r.verdict!=='swap'?`<button class="btn primary" id="jBuyIt">就买，去记账</button>`:''}
      ${r.verdict==='swap'?`<button class="btn primary" id="jGoldIt">好，换金（记投资）</button>`:''}
      <button class="btn ghost" id="jClose">先想想再说</button>
    </div>
  </div>
  <div class="card judge-facts" style="margin-top:16px">
    <div class="vh"><h3>五维判决依据（每一步可查）</h3><span class="tag-soft">透明规则 · 学术依据注明</span></div>
    ${r.dims.map(d => `
      <div class="dim-row">
        <div class="dim-head"><span><b>${d.name}</b><small>${esc(d.src||'')}</small></span>
          <span class="dim-scorebar"><i style="width:${Math.min(100,d.score)}%"></i></span><b class="money" style="min-width:34px;text-align:right">${Math.round(d.score)}</b></div>
        <div class="dim-detail">${esc(d.detail)}</div>
      </div>`).join('')}
    ${r.facts.map(f => `<div class="kf"><span>${f[0]}</span><b>${f[1]}</b></div>`).join('')}
    ${reason?`<div class="kf"><span>你的理由（留档）</span><b style="max-width:320px">${esc(reason)}</b></div>`:''}
  </div>`;
  const beam = res.querySelector('#beamGroup');
  const finalAngle = r.verdict === 'buy' ? -9 : r.verdict === 'swap' ? 11 : 3;
  const low = document.body.classList.contains('dune-low-motion');
  if (beam){
    DuneSFX.creak();
    if (low){ beam.style.transform = 'rotate(' + finalAngle + 'deg)'; DuneSFX.gavel(); }
    else {
      beam.animate([
        {transform:'rotate(0deg)'},
        {transform:'rotate(' + (finalAngle*.4) + 'deg)', offset:.32},
        {transform:'rotate(' + (finalAngle*.08) + 'deg)', offset:.62},
        {transform:'rotate(' + finalAngle + 'deg)'}
      ], {duration:2600, easing:'cubic-bezier(.22,1,.36,1)', fill:'forwards'});
      setTimeout(() => DuneSFX.gavel(), 2450);
      setTimeout(() => DuneSFX.sand(10), 2650);
    }
  } else { DuneSFX.gavel(); }
  res.querySelector('#jClose').addEventListener('click', () => { res.innerHTML = ''; });
  const buyIt = res.querySelector('#jBuyIt');
  if (buyIt) buyIt.addEventListener('click', () => { CALC.buf=''; CALC.cat=catId; CALC.note=item; CALC.type='expense'; CALC.items=[]; go('calc'); });
  const goldIt = res.querySelector('#jGoldIt');
  if (goldIt) goldIt.addEventListener('click', () => { go('assets'); toast('去「黄金持仓」买入 ' + fmtG(r.gram) + ' 克', 'ok'); });
  judgeLLM(ctx, res.querySelector('#jAi'));
  res.scrollIntoView({behavior:'smooth', block:'nearest'});
}

/* ================================================================
   走势图（v3.0）：黄金日 K（代理新浪/壳桥/本地快照） + USDT 折线
   ================================================================ */
function klineSvg(rows){
  const W = 660, H = 300, PL = 56, PR = 14, PT = 16, PB = 40;
  const n = rows.length;
  if (!n) return '';
  const hi = Math.max(...rows.map(r => r.h)), lo = Math.min(...rows.map(r => r.l));
  const span = (hi - lo) || 1;
  const pad = span * .06;
  const top = hi + pad, bot = Math.max(0, lo - pad);
  const Y = v => PT + (top - v) / (top - bot) * (H - PT - PB);
  const cw = (W - PL - PR) / n;
  const X = i => PL + i * cw + cw/2;
  // 网格 + 价格轴
  let grid = '', axis = '';
  for (let g = 0; g <= 4; g++){
    const v = top - (top - bot) * g / 4;
    const y = Y(v);
    grid += `<line x1="${PL}" y1="${y.toFixed(1)}" x2="${W-PR}" y2="${y.toFixed(1)}" stroke="var(--panel-bd)" stroke-dasharray="3 5"/>`;
    axis += `<text x="${PL-8}" y="${(y+4).toFixed(1)}" font-size="10.5" text-anchor="end" fill="var(--ink3)" font-family="Segoe UI">${v >= 1000 ? (v/1000).toFixed(1) + 'k' : v.toFixed(1)}</text>`;
  }
  // MA7
  let maPath = '';
  if (n >= 7){
    const pts = [];
    for (let i = 6; i < n; i++){
      const avg = rows.slice(i-6, i+1).reduce((s, r) => s + r.c, 0) / 7;
      pts.push((i === 6 ? 'M' : 'L') + X(i).toFixed(1) + ' ' + Y(avg).toFixed(1));
    }
    maPath = `<path d="${pts.join(' ')}" fill="none" stroke="var(--accent2)" stroke-width="1.6" opacity=".85"/>`;
  }
  // 蜡烛
  const maxBody = Math.max(2.5, cw * .62);
  let candles = '';
  rows.forEach((r, i) => {
    const up = r.c >= r.o;
    const col = up ? 'var(--rise)' : 'var(--fall)';
    const x = X(i);
    const yo = Y(r.o), yc = Y(r.c), yh = Y(r.h), yl = Y(r.l);
    candles += `<line x1="${x.toFixed(1)}" y1="${yh.toFixed(1)}" x2="${x.toFixed(1)}" y2="${yl.toFixed(1)}" stroke="${col}" stroke-width="1.1" opacity=".8"/>`;
    const bt = Math.min(yo, yc), bb = Math.max(yo, yc), bh = Math.max(1.8, bb - bt);
    candles += `<rect x="${(x - maxBody/2).toFixed(1)}" y="${bt.toFixed(1)}" width="${maxBody.toFixed(1)}" height="${bh.toFixed(1)}" rx="1.2" fill="${up ? 'none' : col}" stroke="${col}" stroke-width="1.2" ${up ? 'fill-opacity=".28"' : ''}/>`;
  });
  // 日期轴（每 ~6 根标一个）
  let dates = '';
  const step = Math.max(1, Math.floor(n / 6));
  rows.forEach((r, i) => {
    if (i % step === 0 || i === n-1){
      dates += `<text x="${X(i).toFixed(1)}" y="${H-12}" font-size="9.5" text-anchor="middle" fill="var(--ink3)">${r.date.slice(5)}</text>`;
    }
  });
  const last = rows[n-1], first = rows[0];
  const chg = ((last.c - first.o) / first.o * 100);
  return `<svg viewBox="0 0 ${W} ${H}" class="kchart-svg">${grid}${axis}${candles}${maPath}${dates}</svg>
  <div class="kchart-tip">区间 ${chg >= 0 ? '+' : ''}${chg.toFixed(2)}%<br>高 ${fmt(hi)} · 低 ${fmt(lo)}</div>`;
}

function lineSvg(rows, unit){
  const W = 660, H = 280, PL = 56, PR = 14, PT = 26, PB = 40;
  const n = rows.length;
  if (!n) return '';
  const hi = Math.max(...rows.map(r => r.v)), lo = Math.min(...rows.map(r => r.v));
  const span = (hi - lo) || .01; const pad = span * .08;
  const top = hi + pad, bot = lo - pad;
  const Y = v => PT + (top - v) / (top - bot) * (H - PT - PB);
  const X = i => PL + i * (W - PL - PR) / Math.max(1, n - 1);
  let grid = '', axis = '';
  for (let g = 0; g <= 4; g++){
    const v = top - (top - bot) * g / 4; const y = Y(v);
    grid += `<line x1="${PL}" y1="${y.toFixed(1)}" x2="${W-PR}" y2="${y.toFixed(1)}" stroke="var(--panel-bd)" stroke-dasharray="3 5"/>`;
    axis += `<text x="${PL-8}" y="${(y+4).toFixed(1)}" font-size="10.5" text-anchor="end" fill="var(--ink3)" font-family="Segoe UI">${v.toFixed(4)}</text>`;
  }
  const pts = rows.map((r, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(r.v).toFixed(1)).join(' ');
  const area = `M${X(0).toFixed(1)} ${H-PB} ` + rows.map((r, i) => 'L' + X(i).toFixed(1) + ' ' + Y(r.v).toFixed(1)).join(' ') + ` L${X(n-1).toFixed(1)} ${H-PB} Z`;
  let dates = '';
  const step = Math.max(1, Math.floor(n / 6));
  rows.forEach((r, i) => { if (i % step === 0 || i === n-1) dates += `<text x="${X(i).toFixed(1)}" y="${H-12}" font-size="9.5" text-anchor="middle" fill="var(--ink3)">${r.date.slice(5)}</text>`; });
  const last = rows[n-1].v, chg = (last - rows[0].v) / rows[0].v * 100;
  const lcy = Y(rows[n-1].v);
  return `<svg viewBox="0 0 ${W} ${H}" class="kchart-svg">
    <defs><linearGradient id="lineArea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="var(--accent)" stop-opacity=".30"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/>
    </linearGradient></defs>
    ${grid}${axis}
    <path d="${area}" fill="url(#lineArea)"/>
    <path d="${pts}" fill="none" stroke="var(--accent)" stroke-width="2.1" stroke-linejoin="round"/>
    <circle cx="${X(n-1).toFixed(1)}" cy="${lcy.toFixed(1)}" r="4" fill="var(--accent)" stroke="var(--bg0)" stroke-width="1.5"/>
    <text x="${X(n-1).toFixed(1)-6}" y="${(lcy-10).toFixed(1)}" font-size="11" font-weight="700" fill="var(--accent)" text-anchor="end" font-family="Segoe UI">${last.toFixed(4)}</text>
    ${dates}</svg>
  <div class="kchart-tip">区间 ${chg >= 0 ? '+' : ''}${chg.toFixed(2)}%<br>高 ${hi.toFixed(4)} · 低 ${lo.toFixed(4)}${unit||''}</div>`;
}

async function openTrendModal(kind){
  const isGold = kind === 'gold';
  const m = openModal(isGold ? '黄金 · 日K走势（已按实时汇率折算为 元/克）' : 'USDT / CNY · 走势图（美元实时汇率）',
    `<div id="trendBody" class="kchart-wrap"><div class="ai-loading"><div class="spin"></div>正在取走势数据…</div></div>
     <div class="pwd-meta" id="trendSrc" style="margin-top:8px"></div>`,
    `<button class="btn ghost" id="tRefresh">刷新数据</button><button class="btn ghost" id="x">关闭</button>`);
  m.querySelector('#x').addEventListener('click', closeModal);
  const load = async () => {
    const body = m.querySelector('#trendBody');
    body.innerHTML = '<div class="ai-loading"><div class="spin"></div>正在取走势数据…</div>';
    m.querySelector('#trendSrc').textContent = '';
    if (isGold){
      const d = await fetchGoldKline(30);
      if (!d || !d.rows || d.rows.length < 2){
        body.innerHTML = `<div class="empty"><div class="big">暂无足够走势数据</div>K 线数据取自本地联网服务（新浪外盘），未启动时逐日累积本地快照。<br>双击「沙丘.bat」启动联网服务即可拉取完整历史 K 线。</div>`;
        return;
      }
      body.innerHTML = klineSvg(d.rows);
      m.querySelector('#trendSrc').textContent = '数据源：' + d.src + ' · 近 ' + d.rows.length + ' 个交易日 · 蜡烛为元/克口径 · 另一条为 MA7 均线';
    } else {
      const d = await fetchUsdtLine(30);
      if (!d || !d.rows || d.rows.length < 2){
        body.innerHTML = `<div class="empty"><div class="big">暂无足够走势数据</div>USDT 折线取自 frankfurter 实时汇率历史（自动直连）；未联网时用本地每日快照累积。</div>`;
        return;
      }
      body.innerHTML = lineSvg(d.rows, ' 元/枚');
      m.querySelector('#trendSrc').textContent = '数据源：' + d.src + ' · ' + d.rows.length + ' 天 · USDT 锚定美元，按实时汇率估值（场内点差通常 <0.5%）';
    }
  };
  m.querySelector('#tRefresh').addEventListener('click', load);
  load();
}