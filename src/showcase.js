/* This file is appended ONLY to design-preview.html by tools/build_showcase.py. */
function bootShowcase(){
 save=()=>{};flushSave=()=>{};exportVaultJson=()=>toast('演示账本不提供真实备份','warn');importVaultFile=()=>toast('请在正式应用导入备份','warn');refreshGold=async()=>{};lock=()=>go('dash');
 const selected=new URLSearchParams(location.search).get('theme');STORE.settings.theme=THEMES.some(t=>t.id===selected)?selected:'starry';STORE.settings.goldSource.auto=false;STORE.settings.llm.enabled=false;
 const d=todayStr(),m=monthStr();STORE.meta.createdAt=new Date().toISOString();
 STORE.assets.accounts=[{id:'demo-cash',name:'日常账户',balance:12680}];STORE.assets.gold=[{id:'demo-gold',grams:15,price:780,date:d}];STORE.assets.stablecoin=[];
 STORE.ledger=[{id:'demo-salary',date:m+'-01',type:'income',cat:'salary',amount:15800,note:'月度工资',src:'demo'},...['food','trans','home','shop','fun','health'].map((cat,i)=>({id:'demo-'+cat,date:m+'-01',type:'expense',cat,amount:[630,185,2800,450,160,90][i],note:['日常餐饮','地铁通勤','房租','日用采购','电影','药品'][i],src:'demo'}))];
 STORE.budgets[m]={total:6500,cats:{food:1500,home:3000}};
 document.documentElement.dataset.theme=STORE.settings.theme;document.body.classList.add('demo-mode');loginView().hidden=true;appEl().hidden=false;DuneFX.setMode('app');applyThemeBg();buildNav();go('dash');
 const bar=document.createElement('div');bar.className='demo-toolbar';bar.innerHTML='<span>本地设计预览 · 演示账本</span><select aria-label="预览主题">'+THEMES.map(t=>`<option value="${t.id}">${t.name}</option>`).join('')+'</select>';document.body.appendChild(bar);const sel=bar.querySelector('select');sel.value=STORE.settings.theme;
 sel.addEventListener('change',()=>{STORE.settings.theme=sel.value;document.documentElement.dataset.theme=sel.value;applyThemeBg();go(_curView);});
 document.getElementById('goldPriceText').textContent='¥825.00/g';document.getElementById('goldPriceSrc').textContent='演示价格';
}
