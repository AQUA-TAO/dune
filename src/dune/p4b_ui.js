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

/* 阿努比斯 · 审判官（v3.2）：埃及岩板画两帧（A 站立持杖 / B 高举挥杖），
   点击开审先挥臂、天平再起摆（两阶段动画，复古两帧硬切换） */

/* 天平舞台（物品端 vs 黄金端）：buy → 物品端（左）下沉 = 负角；swap → 黄金端（右）下沉 = 正角 */
function balanceSvg(itemName, goldGram, verdict){
  const angle = verdict === 'buy' ? -9 : verdict === 'swap' ? 11 : 3;
  const goldLabel = fmtG(goldGram) + 'g';
  return `
  <div class="balance-stage">
    <div class="anu-frames" style="position:relative;flex:none">
      <img src="${MEDIA_ANUBIS_A}" alt="审判官阿努比斯·岩板画" class="anubis-wall anu-a">
      <img src="${MEDIA_ANUBIS_B}" alt="审判官阿努比斯·挥杖" class="anubis-wall anu-b">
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
        <g id="beamGroup" class="beam-group" style="transform-origin:170px 46px;transform:rotate(0deg);transition:transform 1.2s cubic-bezier(.22,1,.36,1);">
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
  /* v3.2 两阶段起手：阿努比斯先挥臂（两帧硬切 + 吱呀声），天平再起摆判定 */
  const frames = res.querySelector('.anu-frames');
  const playBeam = () => {
    if (beam){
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
  };
  if (frames && !low){
    let n = 0;
    const seq = setInterval(() => {
      frames.classList.toggle('striking');
      DuneSFX.creak();
      if (++n >= 4){ clearInterval(seq); frames.classList.remove('striking'); setTimeout(playBeam, 300); }
    }, 210);
  } else { playBeam(); }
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