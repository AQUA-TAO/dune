/* ============ 沙丘 · p6 智能记账：拍照 OCR + 粘贴解析 ============ */

/* ---------- 拍照记账（大模型视觉轨道，OpenAI 兼容） ---------- */
async function ocrImageFile(file){
  const L = STORE.settings.llm;
  if (!L.enabled || !L.baseUrl || !L.apiKey) return {error:'nokey'};
  const b64 = await new Promise((ok, err) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = err; r.readAsDataURL(file); });
  const url = L.baseUrl.replace(/\/+$/, '') + '/chat/completions';
  const sys = '你是记账应用「沙丘」的 OCR 引擎。分析用户上传的消费凭证图片（小票/账单/支付截图），只依据图中真实可见的信息输出严格 JSON（不要输出任何其他文字、不要 markdown 代码块）：{"merchant":"商家名或空串","amount":数字,"date":"YYYY-MM-DD或空串","category":"food|meal|trans|daily|shop|home|fun|social|edu|health|other 之一","note":"一句话商品摘要","confidence":0到1的置信度}。金额找不到就填 0。不得编造图中没有的信息。';
  const user = '请识别这张消费凭证并输出 JSON。';
  try {
    const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 30000);
    const resp = await fetch(url, {method:'POST', signal: ctl.signal,
      headers:{'Content-Type':'application/json', 'Authorization':'Bearer ' + L.apiKey},
      body: JSON.stringify({model: L.model || 'gpt-4o-mini', messages:[
        {role:'system', content:sys},
        {role:'user', content:[{type:'text', text:user}, {type:'image_url', image_url:{url:b64}}]}],
        temperature:0.1, max_tokens:300})});
    clearTimeout(tm);
    const j = await resp.json();
    let txt = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (!txt) return {error:'bad'};
    txt = String(txt).trim().replace(/^```(json)?/i, '').replace(/```$/,'').trim();
    const match = txt.match(/\{[\s\S]*\}/);
    const data = JSON.parse(match ? match[0] : txt);
    return {data};
  } catch(e){ return {error:'net'}; }
}

function openOcrModal(){
  const L = STORE.settings.llm;
  const m = openModal('拍照记账 · 识别凭证', `
    ${(!L.enabled || !L.baseUrl || !L.apiKey) ? `<div class="pill warn" style="display:block;margin-bottom:12px">未配置大模型：无法识图（设置 → 大模型轨道）</div>` : ''}
    <div class="ocr-drop" id="ocrDrop">
      <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 8V6a2 2 0 0 1 2-2h2M20 8V6a2 2 0 0 0-2-2h-2M4 16v2a2 2 0 0 0 2 2h2M20 16v2a2 2 0 0 0-2 2h-2" stroke-linecap="round"/><circle cx="12" cy="12" r="3.4"/><path d="M12 8.6v.01M15.4 12h.01M12 15.4v.01M8.6 12h.01" stroke-linecap="round" stroke-width="2.4"/></svg>
      <div><b>选一张消费凭证</b><br><small>小票 / 账单 / 微信支付截图 · 图片仅发给你自己的模型</small></div>
      <input type="file" id="ocrFile" accept="image/*" style="display:none">
      <button class="btn primary" id="ocrPick" style="margin-top:10px">选择图片</button>
    </div>
    <div id="ocrOut"></div>`,
    `<button class="btn ghost" id="x">关闭</button>`);
  m.querySelector('#x').addEventListener('click', closeModal);
  const drop = m.querySelector('#ocrDrop'), fileInput = m.querySelector('#ocrFile'), out = m.querySelector('#ocrOut');
  const pick = () => fileInput.click();
  m.querySelector('#ocrPick').addEventListener('click', pick);
  drop.addEventListener('click', e => { if (e.target === drop || e.target.tagName === 'B' || e.target.tagName === 'SMALL' || e.target.tagName === 'DIV' || e.target.tagName === 'svg') pick(); });
  // 拖拽支持
  ['dragover','drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); }));
  drop.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f) handle(f); });
  fileInput.addEventListener('change', () => { if (fileInput.files[0]) handle(fileInput.files[0]); });
  async function handle(f){
    if (!/^image\//.test(f.type)) return toast('请选图片文件', 'bad');
    if (!L.enabled || !L.baseUrl || !L.apiKey){
      out.innerHTML = `<div class="pill warn" style="display:block">未配置大模型，无法识图。<br>可以在「设置 → 大模型轨道」填入 OpenAI 兼容接口（需支持视觉的模型，如 gpt-4o-mini）。<br>或改用下方「粘贴记账」。</div>${pasteHtml()}`;
      bindPaste(out);
      return;
    }
    out.innerHTML = '<div class="ai-loading"><div class="spin"></div>阿努比斯正在读图…</div>';
    const t0 = Date.now();
    const r = await ocrImageFile(f);
    if (r.error === 'net'){ out.innerHTML = `<div class="pill bad" style="display:block">识别请求失败（网络或配置问题）</div>${pasteHtml()}`; bindPaste(out); return; }
    if (r.error || !r.data){ out.innerHTML = `<div class="pill bad" style="display:block">模型未返回有效结果</div>`; return; }
    showOcrPreview(r.data, out, f);
  }
}

/* OCR 结果预览卡（可修改后入账） */
function showOcrPreview(d, out, file){
  const catGuess = EXPENSE_CATS.find(c => c.id === d.category) ? d.category : guessCat(d.note || d.merchant || '');
  out.innerHTML = `
  <div class="ocr-result">
    <div class="ocr-img-wrap"><img id="ocrThumb" alt="凭证预览"></div>
    <div class="grid g2">
      <div class="field"><label>金额（元）</label><input class="inp money" id="oAmt" type="number" step="0.01" value="${parseFloat(d.amount)||''}"></div>
      <div class="field"><label>日期</label><input class="inp" type="date" id="oDate" value="${esc(d.date) || todayStr()}"></div>
      <div class="field"><label>分类</label><select class="inp" id="oCat">${EXPENSE_CATS.map(c=>`<option value="${c.id}" ${c.id===catGuess?'selected':''}>${c.name}</option>`).join('')}</select></div>
      <div class="field"><label>备注</label><input class="inp" id="oNote" value="${esc(((d.merchant||'') + ' ' + (d.note||'')).trim().slice(0,40))}" maxlength="40"></div>
    </div>
    ${d.confidence !== undefined ? `<div class="pwd-meta">模型置信度 ${(d.confidence*100).toFixed(0)}% · 请核对后入账（绝不静默入账）</div>` : `<div class="pwd-meta">请核对后入账（绝不静默入账）</div>`}
    <div style="display:flex;gap:10px;margin-top:8px;justify-content:flex-end">
      <button class="btn ghost" id="oRe">换一张</button>
      <button class="btn primary" id="oOk">确认入账</button>
    </div>
  </div>`;
  const img = out.querySelector('#ocrThumb');
  if (file){ const url = URL.createObjectURL(file); img.src = url; }
  out.querySelector('#oRe').addEventListener('click', () => { out.innerHTML = ''; m2pickagain(); });
  out.querySelector('#oOk').addEventListener('click', () => {
    const amt = parseFloat(out.querySelector('#oAmt').value);
    if (!(amt > 0)) return toast('金额要大于 0', 'bad');
    addTx({type:'expense', cat: out.querySelector('#oCat').value, amount: Math.round(amt*100)/100,
      note: out.querySelector('#oNote').value.trim(), date: out.querySelector('#oDate').value || todayStr(), src:'ocr'});
    save(); closeModal(); toast('已入账 ' + fmt(amt) + ' 元（AI 识别·已核对）', 'ok');
    DuneSFX.book();
    go('ledger');
  });
  function m2pickagain(){ const fi = document.getElementById('ocrFile'); if (fi) fi.click(); }
}

/* ---------- 粘贴记账（本地正则解析，零联网） ---------- */
const PASTE_RULES = [
  {re:/(?:微信支付|支付宝|消费|付款)[^\d]{0,14}([\d,]+\.?\d{0,2})\s*元/, grp:1},
  {re:/[¥￥]\s*([\d,]+\.?\d{0,2})/, grp:1},
  {re:/([\d,]+\.?\d{2})\s*元/, grp:1}
];
const CAT_KEYWORDS = [
  {cat:'food',   kws:['早餐','早餐','肠粉','包子','豆浆','面包','咖啡','奶茶','小食']},
  {cat:'meal',   kws:['午餐','晚餐','外卖','饭店','餐馆','火锅','烧烤','食堂','麻辣烫','面馆','米线','炒饭']},
  {cat:'trans',  kws:['地铁','公交','出租','滴滴','打车','加油','充电桩','停车','高铁','火车','机票','单车']},
  {cat:'daily',  kws:['超市','日用','纸巾','洗衣','水费','电费','燃气','物业']},
  {cat:'shop',   kws:['淘宝','京东','拼多多','抖音商城','服饰','服装','鞋','包','化妆品','护肤品','数码','手机']},
  {cat:'home',   kws:['房租','房贷','租金']},
  {cat:'fun',    kws:['电影','游戏','视频会员','会员','演出','ktv','旅游','门票']},
  {cat:'social', kws:['红包','转账给','随礼','礼物','请客']},
  {cat:'edu',    kws:['书','课程','培训','学费','文具']},
  {cat:'health', kws:['药','医院','挂号','体检','门诊']}
];
function guessCat(text){
  const t = String(text || '');
  for (const r of CAT_KEYWORDS){ if (r.kws.some(k => t.includes(k))) return r.cat; }
  return 'other';
}
function parsePastedText(t){
  let amount = null;
  for (const rule of PASTE_RULES){
    const m = t.match(rule.re);
    if (m){ amount = parseFloat(m[rule.grp].replace(/,/g,'')); if (amount > 0) break; }
  }
  const dateM = t.match(/(\d{1,2})月(\d{1,2})日/) || t.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  let date = todayStr();
  if (dateM){
    if (dateM.length === 3 && dateM[0].includes('月')){
      const mm = String(Number(dateM[1])).padStart(2,'0'), dd = String(Number(dateM[2])).padStart(2,'0');
      date = new Date().getFullYear() + '-' + mm + '-' + dd;
    } else if (dateM.length === 4){
      date = dateM[0];
    }
  }
  const cat = guessCat(t);
  const merchantM = t.match(/(?:在|向|给|于)([^,，。;；\s]{2,12}?)(?:支付|消费|付款|购买了)/);
  return {amount, date, cat, merchant: merchantM ? merchantM[1] : ''};
}
function pasteHtml(){
  return `
  <div style="border-top:1px dashed var(--panel-bd);margin-top:16px;padding-top:14px">
    <div class="stat-cap" style="margin-bottom:8px">或者：粘贴记账（微信支付通知复制过来，本地解析零联网）</div>
    <textarea class="inp" id="pTxt" rows="3" placeholder="直接粘贴文字，例如：&#10;微信支付：向XX早餐店支付18.00元&#10;或：支付宝 账单详情 12月01日 38.5元"></textarea>
    <div style="display:flex;gap:10px;margin-top:10px;justify-content:flex-end">
      <button class="btn" id="pRead">读剪贴板</button>
      <button class="btn primary" id="pParse">解析</button>
    </div>
  </div>`;
}
function bindPaste(container){
  const ta = container.querySelector('#pTxt');
  container.querySelector('#pRead').addEventListener('click', async () => {
    try {
      const txt = await navigator.clipboard.readText();
      if (txt){ ta.value = txt.trim(); toast('剪贴板已读取', 'ok'); }
      else toast('剪贴板是空的', 'warn');
    } catch(e){ toast('无法读剪贴板（权限），请手动 Ctrl+V 粘贴到框里', 'warn'); ta.focus(); }
  });
  container.querySelector('#pParse').addEventListener('click', () => {
    const t = ta.value.trim();
    if (!t) return toast('先粘贴或输入文字', 'warn');
    const p = parsePastedText(t);
    if (!p.amount || !(p.amount > 0)) return toast('没解析到金额——检查文字里有没有「xx.xx元」或「¥xx」', 'bad');
    // 填入预览卡
    const out = container.querySelector('#ocrOut2') || (() => { const d = document.createElement('div'); d.id = 'ocrOut2'; container.appendChild(d); return d; })();
    showPastePreview(p, out, t);
  });
}
function showPastePreview(p, out, raw){
  out.innerHTML = `
  <div class="ocr-result">
    <div class="pill ok" style="display:block;margin-bottom:10px">解析成功（本地规则，零联网）</div>
    <div class="grid g2">
      <div class="field"><label>金额（元）</label><input class="inp money" id="pAmt" type="number" step="0.01" value="${p.amount}"></div>
      <div class="field"><label>日期</label><input class="inp" type="date" id="pDate" value="${p.date}"></div>
      <div class="field"><label>分类</label><select class="inp" id="pCat">${EXPENSE_CATS.map(c=>`<option value="${c.id}" ${c.id===p.cat?'selected':''}>${c.name}</option>`).join('')}</select></div>
      <div class="field"><label>备注</label><input class="inp" id="pNote" value="${esc(((p.merchant||'')+' 粘贴').trim())}" maxlength="40"></div>
    </div>
    <div style="display:flex;gap:10px;justify-content:flex-end">
      <button class="btn primary" id="pOk">确认入账</button>
    </div>
  </div>`;
  out.querySelector('#pOk').addEventListener('click', () => {
    const amt = parseFloat(out.querySelector('#pAmt').value);
    if (!(amt > 0)) return toast('金额要大于 0', 'bad');
    addTx({type:'expense', cat: out.querySelector('#pCat').value, amount: Math.round(amt*100)/100,
      note: out.querySelector('#pNote').value.trim().replace(' 粘贴',''), date: out.querySelector('#pDate').value || todayStr(), src:'paste'});
    save(); closeModal(); toast('已入账 ' + fmt(amt) + ' 元（粘贴解析）', 'ok');
    DuneSFX.book();
    go('ledger');
  });
}

/* 智能记账总入口（拍照 + 粘贴合一弹窗） */
function openSmartEntry(){
  const L = STORE.settings.llm;
  const m = openModal('智能记账 · 拍照或粘贴', `
    ${(!L.enabled || !L.baseUrl || !L.apiKey) ? `<div class="pill warn" style="display:block;margin-bottom:12px">大模型未配置：拍照识图暂不可用（设置 → 大模型轨道）；粘贴记账不受影响</div>` : ''}
    <div class="ocr-drop" id="ocrDrop">
      <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 8V6a2 2 0 0 1 2-2h2M20 8V6a2 2 0 0 0-2-2h-2M4 16v2a2 2 0 0 0 2 2h2M20 16v2a2 2 0 0 0-2 2h-2" stroke-linecap="round"/><circle cx="12" cy="12" r="3.4"/><path d="M12 8.6v.01M15.4 12h.01M12 15.4v.01M8.6 12h.01" stroke-linecap="round" stroke-width="2.4"/></svg>
      <div><b>拍照记账 · 识别凭证</b><br><small>小票 / 账单 / 支付截图 · 图片仅发给你自己的模型</small></div>
      <input type="file" id="ocrFile" accept="image/*" style="display:none">
      <button class="btn primary" id="ocrPick" style="margin-top:10px">选择图片</button>
    </div>
    <div id="ocrOut"></div>
    ${pasteHtml()}`,
  `<button class="btn ghost" id="x">关闭</button>`);
  m.querySelector('#x').addEventListener('click', closeModal);
  const drop = m.querySelector('#ocrDrop'), fileInput = m.querySelector('#ocrFile'), out = m.querySelector('#ocrOut');
  const pick = () => fileInput.click();
  m.querySelector('#ocrPick').addEventListener('click', pick);
  drop.addEventListener('click', e => { if (e.target === drop || ['B','SMALL','DIV','svg'].includes(e.target.tagName)) pick(); });
  ['dragover','drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); }));
  drop.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f) handle(f); });
  fileInput.addEventListener('change', () => { if (fileInput.files[0]) handle(fileInput.files[0]); });
  bindPaste(m);
  async function handle(f){
    if (!/^image\//.test(f.type)) return toast('请选图片文件', 'bad');
    if (!L.enabled || !L.baseUrl || !L.apiKey){
      toast('拍照识别需要大模型（设置 → 大模型轨道），先用下方粘贴记账', 'warn');
      const ta = m.querySelector('#pTxt'); if (ta) ta.focus();
      return;
    }
    out.innerHTML = '<div class="ai-loading"><div class="spin"></div>阿努比斯正在读图…</div>';
    const r = await ocrImageFile(f);
    if (r.error === 'net'){ out.innerHTML = `<div class="pill bad" style="display:block">识别请求失败（网络或配置问题）</div>`; return; }
    if (r.error || !r.data){ out.innerHTML = `<div class="pill bad" style="display:block">模型未返回有效结果</div>`; return; }
    showOcrPreview(r.data, out, f);
  }
}
