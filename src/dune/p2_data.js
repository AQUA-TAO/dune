/* ============ 沙丘 · p2 数据与常量（v3.2 八比特岩板画版） ============ */
'use strict';

const DUNE_VERSION = '3.5.0';
const DUNE_VAULT_KEY = 'dune_vault_v1';

// —— 支出分类（v3.3 对齐主流记账软件：大类 + 贴近生活的细分 sub，旧 id 全兼容） ——
const EXPENSE_CATS = [
  {id:'food',   name:'餐饮',  qk:'餐饮',  color:'#e8b04b', sub:['早餐','午餐','晚餐','外卖','夜宵','奶茶咖啡','零食']},
  {id:'meal',   name:'外出聚餐',  qk:'聚餐',  color:'#d98f18', sub:['下馆子','朋友聚餐','家庭聚餐','工作餐']},
  {id:'fruit',  name:'水果生鲜', qk:'水果', color:'#8fd85a', sub:['水果','蔬菜','肉蛋','海鲜']},
  {id:'trans',  name:'交通',  qk:'交通',  color:'#4cc9f0', sub:['公交地铁','打车','加油充电','停车过路','火车机票']},
  {id:'daily',  name:'日用',  qk:'日用',  color:'#8f7cf0', sub:['超市百货','纸品清洁','家居杂货']},
  {id:'shop',   name:'购物',  qk:'购物',  color:'#ff6b6b', sub:['服饰鞋包','美妆护肤','数码家电','图书文具']},
  {id:'home',   name:'居住',  qk:'居住',  color:'#37c6d8', sub:['房租','房贷','水费','电费','燃气费','物业费','话费','宽带']},
  {id:'fun',    name:'文娱',  qk:'文娱',  color:'#c7f568', sub:['电影演出','游戏充值','运动健身','旅游住宿']},
  {id:'social', name:'人情',  qk:'人情',  color:'#f0868f', sub:['红白喜事','礼物打赏','请客随份']},
  {id:'edu',    name:'教育',  qk:'教育',  color:'#7cc4e8', sub:['课程培训','书籍','考证']},
  {id:'health', name:'医疗',  qk:'医疗',  color:'#5ad88b', sub:['药品','门诊','体检']},
  {id:'pet',    name:'宠物',  qk:'宠物',  color:'#e8a0b4', sub:['粮食用品','洗护医疗']},
  {id:'other',  name:'其他',  color:'#a8a29e'}
];
const INCOME_CATS = [
  {id:'salary', name:'工资',   color:'#5ad88b'},
  {id:'bonus',  name:'奖金',   color:'#37c6d8'},
  {id:'side',   name:'兼职',   color:'#c7f568'},
  {id:'gold',   name:'黄金卖出', color:'#e8b04b'},
  {id:'stable', name:'稳定币赎回', color:'#8f7cf0'},
  {id:'other',  name:'其他',   color:'#a8a29e'}
];
function catInfo(catId, income){
  const list = income ? INCOME_CATS : EXPENSE_CATS;
  return list.find(c => c.id === catId) || list[list.length-1];
}

/* ============ 主题（沙丘4 + 世界建筑4） ============
   photo：有内嵌背景图（MEDIA_BG，Pixabay Content License 免费商用）
   veil ：背景图上的主题色纱罩（上下浓中段透，保证文字可读）
    每主题一首内嵌 BGM（MEDIA_BGM，8-bit 化 120 秒 A/B 变奏循环） */
const THEMES = [
  {id:'starry', name:'星夜像素', desc:'八比特银河 · 深空蓝紫', sw:'linear-gradient(160deg,#0b0e17,#3a2f6a)', photo:true, veil:'rgba(11,14,23,.78)', arch:'火箭'},
  {id:'dawn',   name:'荒漠黎明', desc:'暖米白 · 晨光橙金', sw:'linear-gradient(160deg,#f7efe2,#f4c98a)', photo:false, arch:'沙丘'},
  {id:'oasis',  name:'绿洲像素', desc:'八比特绿洲 · 棕榈倒影', sw:'linear-gradient(160deg,#07211f,#1a5c4f)', photo:true, veil:'rgba(7,33,31,.76)', arch:'沙丘'},
  {id:'ember',  name:'熔金余烬', desc:'炭黑棕 · 炽金橙红', sw:'linear-gradient(160deg,#150d0a,#5c2a10)', photo:false, arch:'沙丘'},
  /* —— 世界建筑主题（八比特重绘） —— */
  {id:'greatwall', name:'长城像素', desc:'八比特长城 · 晨光砖垛', sw:'linear-gradient(160deg,#2b3138,#8a2f26)', photo:true, veil:'rgba(26,30,36,.70)', arch:'长城'},
  {id:'pyramid', name:'金字塔像素', desc:'八比特吉萨 · 狮身金面', sw:'linear-gradient(160deg,#1f1608,#7a5a1c)', photo:true, veil:'rgba(20,14,6,.66)', arch:'金字塔'},
  {id:'louvre', name:'卢浮宫像素', desc:'八比特鴝金 · 月夜宫窗', sw:'linear-gradient(160deg,#f5f1e8,#c9a86a)', photo:true, veil:'rgba(243,238,228,.74)', arch:'卢浮宫'},
  {id:'petersburg', name:'冬宫像素', desc:'八比特冬宫 · 极光蓝金', sw:'linear-gradient(160deg,#0a1626,#1c5f6e)', photo:true, veil:'rgba(9,18,32,.70)', arch:'冬宫'}
];

// —— 工资模板 / 信封 / 快捷 ——
const WAGE_TEMPLATE = [
  {name:'基本工资', sign:1},
  {name:'绩效/课时费', sign:1},
  {name:'加班费', sign:1},
  {name:'五险一金（个人）', sign:-1},
  {name:'个人所得税', sign:-1}
];
const ENVELOPES = [
  {id:'must',   name:'必要', dot:'#ff6b6b', desc:'房租水电 · 必须'},
  {id:'save',   name:'储蓄', dot:'#4cc9f0', desc:'应急金 · 攒塔'},
  {id:'invest', name:'投资', dot:'#e8b04b', desc:'黄金 · 稳定币'},
  {id:'flex',   name:'弹性', dot:'#8f7cf0', desc:'享乐 · 自由'}
];
const QUICK_DEFAULT = ['早餐','午餐','晚餐','奶茶咖啡','水果','公交地铁','打车','房租','电费','话费','文娱','购物','日用','医疗'];

/* —— 每日经济要闻（v3.3：代理/壳桥拉新浪实时，此为离线快照兑底 · 按优先级排序） —— */
const SINA_NEWS_URL = 'https://feed.mix.sina.com.cn/api/roll/get?pageid=153&lid=2516&k=&num=80&page=1';
const NEWS_CACHE_KEY = 'dune_news_cache_v1';
const DEFAULT_NEWS = [
 {t:'伯克希尔公告：名誉董事长沃伦·巴菲特去世，享年96岁',src:'伯克希尔公告',url:'https://www.berkshirehathaway.com/news/dec0126.pdf',ts:Date.parse('2026-12-01T18:00:00-05:00')},
 {t:'11月中国制造业PMI为49.4%，较上月回升0.1个百分点',src:'国家统计局',url:'https://www.stats.gov.cn/sj/zxfbhjd/202611/t20261130_1965955.html',ts:Date.parse('2026-11-30T09:30:00+08:00')},
 {t:'美联储通过FedNow新规，允许银行和信用社借助中介转账',src:'美联储',url:'https://www.federalreserve.gov/newsevents/pressreleases/other20261201a.htm',ts:Date.parse('2026-12-01T16:00:00-05:00')},
 {t:'华尔街科技股反弹后，亚洲股市多数上涨',src:'美联社',url:'https://apnews.com/article/1a64d4af96f4dba9240cffb351b6af8c',ts:Date.parse('2026-12-02T04:33:17Z')},
 {t:'中东原油仍在流通，航运风险使能源供应保持脆弱',src:'美联社',url:'https://apnews.com/article/a91bc13d2af0266fc0dcfb4344165481',ts:Date.parse('2026-12-01T23:10:19Z')}
];
/* 新闻优先级打分：重大央行与宏观政策优先，兼顾市场与人物 */
function newsScore(t){
  let s = 0;
  if (/巴菲特|美联储|央行|降息|加息/.test(t)) s += 60;
  if (/金价|黄金|油价|A股|美股|指数/.test(t)) s += 35;
  if (/新规|政策|施行|实施|监管|PMI|GDP|通胀|财政|关税|国债/.test(t)) s += 45;
  if (/日报|早报|周报|盘前|有色金属类|农产品/.test(t)) s -= 40;   // 机构日报降权
  if (/巴菲特.*(去世|逝世)|去世.*巴菲特/.test(t)) s += 35;
  if (/语录|箴言|悼念|回顾|投资经/.test(t)) s -= 25;
  return s;
}

/* —— 数据源 —— */
const GOLD_APIS = {
  piggy:  'https://myok888.top/gold/api/price/today',
  spot:   'https://api.gold-api.com/price/XAU',
  fx:     'https://api.frankfurter.dev/v1/latest?base=USD&symbols=CNY',
  fxHist: 'https://api.frankfurter.dev/v1/{d0}..{d1}?base=USD&symbols=CNY'   // 30 天 USDT/CNY 折线
};
const PROXY_BASE = 'http://127.0.0.1:8730';       // 联网服务.py（可选增强）
const SINA_K  = PROXY_BASE + '/p/k?days=';          // 黄金日 K（新浪转发）
const GRAM_PER_OZ = 31.1034768;

// —— 判决 ——
const VERDICTS = {
  buy:  {cls:'jv-buy',  text:'撒 沙 成 路', hint:'值得买：天平向欲望倾斜'},
  wait: {cls:'jv-wait', text:'风 未 起 时', hint:'再等等：天平仍在摇摆'},
  swap: {cls:'jv-swap', text:'聚 沙 成 塔', hint:'换金更值：天平向黄金倾斜'}
};

/* —— 五维评价体系（学术依据）—— */
const DIMENSIONS = [
  {id:'finance', name:'财务底盘', weight:30, src:'Thaler·心理账户(1985)'},
  {id:'quality', name:'质价比',   weight:25, src:'Zeithaml·感知价值(1988)'},
  {id:'season',  name:'季节契合', weight:15, src:'季节性消费研究'},
  {id:'emotion', name:'情绪状态', weight:15, src:'冲动购买三型·自我损耗'},
  {id:'opportunity', name:'机会成本', weight:15, src:'积沙成塔·现货计重'}
];
const PURPOSE_OPTS = [
  {v:'daily',   t:'日常必需（没了影响生活）'},
  {v:'durable', t:'耐用品保值（可用多年/有残值）'},
  {v:'joy',     t:'纯享乐（快乐就好，不指望保值）'}
];
const SEASON_OPTS = [
  {v:'now',    t:'当季刚需（这个季节马上要用）'},
  {v:'offbuy', t:'反季折扣囤货（现在便宜，以后用）'},
  {v:'all',    t:'常年通用（不分季节）'},
  {v:'wrong',  t:'当季反常（这季节用不上/只为拍照）'}
];
const EMOTION_OPTS = [
  {v:'calm',   t:'平静理性，想清楚了'},
  {v:'tired',  t:'心累，想犒劳自己'},
  {v:'excited',t:'兴奋上头，就很想要'},
  {v:'planted',t:'刚被种草（直播/推荐/广告）'}
];
const PRICE_CMP_OPTS = [
  {v:'lower', t:'比过价，低于市价'},
  {v:'fair',  t:'与市价持平'},
  {v:'higher',t:'没比过 / 溢价'}
];
const DURABILITY_OPTS = [
  {v:'long',  t:'耐用（材质好，能用好几年）'},
  {v:'mid',   t:'一般（一两年正常损耗）'},
  {v:'short', t:'易耗（几次就可能坏/过时）'}
];

/* —— 每日一沙知识库 —— */
const KNOWLEDGE = [
  {tag:'黄金', q:'为什么黄金被称为避险资产？', a:'黄金没有信用对手方（不依赖任何机构兑付），供给刚性（每年新开采量仅占存量约 1.7%），在货币信用波动时往往被当作价值锚。', s:'世界黄金协会（WGC）常见论述'},
  {tag:'黄金', q:'金价和实际利率是什么关系？', a:'通常反向：实际利率（名义利率−通胀）越高，持有无息的黄金机会成本越大，金价承压；实际利率走低甚至为负时黄金更受青睐。', s:'市场长期经验规律'},
  {tag:'黄金', q:'「元/克」和「美元/盎司」怎么换算？', a:'1 金衡盎司 = 31.1035 克。美元金价 × 美元兑人民币 ÷ 31.1035 ≈ 国内克价（不含点差工费）。', s:'计量换算常识'},
  {tag:'黄金', q:'积存金、金条、黄金ETF 有什么差别？', a:'积存金按克记账可换取实物（银行渠道）；金条一次性买断实物（有工费存储问题）；黄金ETF 像股票一样买卖（无实物交割便利但有管理费）。', s:'常见渠道对比'},
  {tag:'黄金', q:'点差和工费是什么？', a:'买入卖出之间有个价差（点差），金饰还有每克几十到上百元的工费——这是买入时立刻承担的隐形成本，越频繁交易磨损越大。', s:'柜台交易常识'},
  {tag:'黄金', q:'为什么定投能平滑波动？', a:'每次买入固定金额，价高时买到克数少、价低时买到克数多，长期平均成本被摊薄——这就是「定投微笑曲线」的原理。', s:'成本平均法（Cost Averaging）'},
  {tag:'黄金', q:'金饰为什么保值差？', a:'金饰零售价 = 金料 + 工艺溢价 + 品牌溢价，回收时只按金料称重计价，溢价部分几乎全部沉没。保值优先选低工费形式。', s:'小金猪优化报告结论'},
  {tag:'黄金', q:'72 法则是什么？', a:'年化收益约 x% 时，翻倍所需年数 ≈ 72 ÷ x。例：年化 6% 约 12 年翻一倍；黄金长期年化低，翻倍更慢，靠的是稳。', s:'复利估算速算'},
  {tag:'黄金', q:'央行购金和金价有关系吗？', a:'全球央行近年连续净购金，是金价的重要长期支撑之一；央行购金反映的是储备多元化需求，与散户的短期买卖逻辑不同。', s:'世界黄金协会央行报告'},
  {tag:'黄金', q:'「不把鸡蛋放一个篮子」的数学？', a:'组合里资产相关性越低，整体波动越小。黄金与股票债券相关性通常较低，是常见的分散配置工具——但分散不等于保证不亏。', s:'组合理论常识'},
  {tag:'稳定币', q:'USDT 是什么？', a:'USDT 由 Tether 发行，宣称每枚有等值资产储备支撑，目标锚定 1 美元。它是在交易所之间转移价值最常用的稳定币。', s:'稳定币公开资料'},
  {tag:'稳定币', q:'稳定币的「脱锚」是什么？', a:'恐慌或储备疑虑时价格短暂偏离 1 美元（如 2023 年 3 月 USDC 曾跌到 0.97）。脱锚通常几小时内回归，但极端情况可能更严重。', s:'公开市场事件记录'},
  {tag:'稳定币', q:'场内价差是什么？', a:'同一稳定币在不同渠道价格略有不同（通常 7.2~7.4 元区间浮动），大额进出时点差即真实成本，兑换前比价能省下不少。', s:'交易常识'},
  {tag:'稳定币', q:'稳定币有利息吗？', a:'把稳定币放在能生息的合规产品里可获得类似「美元存款」的收益，但收益意味着承担对应的对手方与平台风险——收益永远伴随风险。', s:'风险收益常识'},
  {tag:'稳定币', q:'为什么用稳定币计价部分资产？', a:'稳定币≈美元的数字化形式，持有一部分相当于持有美元资产，可对冲人民币单一货币风险；同时流动性极高，进出快。', s:'资产配置常识'},
  {tag:'行为经济学', q:'什么是「心理账户」？', a:'塞勒发现：人会把钱在心里分成不同账户（工资、奖金、白捡），同样 100 元花在不同账户上心理感受完全不同——所以发奖金就忍不住乱花。记账的本质就是合并这些账户看清真相。', s:'Thaler 1985, JCR（诺奖 2017）'},
  {tag:'行为经济学', q:'什么是「损失厌恶」？', a:'亏 100 元的痛苦大约是赚 100 元快乐的两倍。这让人拿不住盈利的单子、却死扛亏损的单子——黄金浮亏不肯卖也是它。', s:'Kahneman & Tversky 1979 前景理论'},
  {tag:'行为经济学', q:'什么是「沉没成本谬误」？', a:'已经花掉的钱不该影响下一步决策，但人会为了「不浪费」继续投入：衣服买了不合身舍不得闲置，就再花钱买搭配。问自己：如果今天没买过它，我还会买吗？', s:'决策科学常识'},
  {tag:'行为经济学', q:'冲动购买有哪三种类型？', a:'纯冲动型（完全没计划）、刺激冲动型（看到促销才想买）、计划冲动型（本来就想要，等打折）。越靠前者越容易后悔——审判前先给自己归类。', s:'Stern 1962 分类'},
  {tag:'行为经济学', q:'为什么心累时特别想剁手？', a:'自我损耗理论：控制情绪和 resist 冲动用的是同一块「意志力电池」，心累时电池耗尽，购物冲动最难拦住——先休息，再决定买不买。', s:'Baumeister 自我损耗研究'},
  {tag:'行为经济学', q:'「冷静期」真的有用吗？', a:'研究发现，把决策推迟一段（哪怕放购物车 24 小时），冲动型购买显著下降而不影响真需要的购买。给欲望一点时间，它会自己退潮。', s:'跨期选择研究（陈发动等 2024）'},
  {tag:'行为经济学', q:'什么是「双曲贴现」？', a:'人会过度看重眼前小利而低估未来大利：奶茶现在爽 vs 同样 15 元 10 年后按 5% 增值约 24 元。记成克金会更直观——这是沙丘每笔折算克金的初衷。', s:'行为经济学经典'},
  {tag:'行为经济学', q:'什么是「锚定效应」？', a:'原价 999 划线卖 399，你会觉得「省了 600」——其实只该问值不值 399。锚定原价是商家最爱用的定价心理学。', s:'Tversky & Kahneman 1974'},
  {tag:'行为经济学', q:'什么是「禀赋效应」？', a:'东西一旦属于自己，估值立刻变高：二手转让时卖家总觉得「我这件值更多」。买回来闲置的东西，你高估了它的价值。', s:'Kahneman 1990 实验'},
  {tag:'行为经济学', q:'稀缺话术为什么有效？', a:'「仅剩 3 件」「最后 1 小时」触发损失厌恶（怕错过）压过理性评估。真需要的东西，明天也买得到。', s:'消费心理学常识'},
  {tag:'理财', q:'应急金该留多少？', a:'常见建议 3~6 个月必要生活费，放活期或货基这类随取的地方。应急金优先于投资——它是你在意外中不用折价卖黄金的底气。', s:'个人理财通识'},
  {tag:'理财', q:'记账本身为什么有用？', a:'「意识效应」：仅仅是被记录这件事，就会让人自发收敛行为。研究反复发现记账的人支出增长更慢——沙丘记下每一粒沙，塔就自然长高。', s:'行为研究综述'},
  {tag:'理财', q:'50/30/20 法则是什么？', a:'收入的 50% 必要开支、30% 弹性享受、20% 储蓄投资。不必精确，但它给了「花到哪了」的直觉参照——对应沙丘四信封的划分思路。', s:'常见理财法则'},
  {tag:'理财', q:'结构性优化 vs 一刀切压缩？', a:'把支出砍到无法生活通常失败，找到结构性大项（订阅、外卖频率、打车）逐项优化，比每天折磨自己省 3 块钱有效得多。', s:'预算管理常识'},
  {tag:'购物', q:'「次用成本」怎么算？', a:'单价 ÷ 预计使用次数 = 每次使用成本。1200 元大衣穿 200 次 = 6 元/次，很值；3000 元跑鞋一年穿 5 次 = 600 元/次，贵得离谱。这是天平称量的核心秤砣。', s:'Zeithaml 感知价值方法'},
  {tag:'购物', q:'质价比和性价比差在哪？', a:'性价比比的是参数/价格；质价比看的是质量、耐久、设计、服务与价格的平衡——参数堆砌不等于长期好用，材质与做工才是穿得久的依据。', s:'质价比概念（消费领域）'},
  {tag:'购物', q:'反季买冬衣的真相？', a:'反季折扣确实便宜（常 3~5 折），但你要付出：资金占用到冬天、款式风险（明年可能不喜欢）、以及「便宜就买」的冲动叠加。真需要的大件反季买划算，可买可不买的就是花钱买库存。', s:'消费观察常识'},
  {tag:'购物', q:'「到手价」口径为什么重要？', a:'满减、券、运费、赠品折算后才是真到手价。只比页面标价容易被「到手价口径不一」收割——统一口径再比价。', s:'零售定价观察'},
  {tag:'购物', q:'订阅制的隐藏成本？', a:'订阅的诡计在于「小额无痛」：每月 15 元一年就是 180 元。把订阅清单拉出来按年化审视一遍，通常能砍掉 1/3。', s:'订阅经济观察'},
  {tag:'投资', q:'复利的关键是什么？', a:'不是收益率而是「不中断」：时间 × 收益率同向叠加才滚雪球。频繁清仓重开等于每次从零开始——这也是攒金圈「攒着不动」的朴素智慧。', s:'复利数学'},
  {tag:'投资', q:'什么是「波动率拖累」？', a:'涨 20% 跌 20% 不是回本，是 0.96：大起大落的组合长期反而缩水。稳稳的 5% 比过山车的 5% 更值钱——黄金在组合里的作用正是「降波动」。', s:'收益算术常识'},
  {tag:'投资', q:'定投的微笑曲线？', a:'下跌时坚持定投，低位积累了更多筹码，行情回暖时成本线的曲线路径像微笑。最难的是跌的时候还在买——自动规则的价值。', s:'成本平均法图示'},
  {tag:'投资', q:'为什么要有止盈阶梯？', a:'情绪化的「再等等」常常把浮盈等成浮亏。事先写好纪律（涨 25% 卖 1/3 之类），到点执行——规则替你挡住贪婪与恐惧。', s:'交易纪律常识'},
  {tag:'投资', q:'再平衡是什么？', a:'定期把偏离目标的资产配比调回来：涨多了的减一点、跌多了的补一点，等于纪律化的高抛低吸。沙丘的资产配比环就是为此服务。', s:'资产配置方法'},
  {tag:'投资', q:'「风险预算」怎么理解？', a:'先决定最多能亏多少（比如总资产的 5%），再倒推仓位大小。用「能睡得着觉」来定仓位，比用「想赚多少」靠谱。', s:'风险管理常识'},
  {tag:'攒金', q:'「攒金党」为什么多是女生？', a:'公开调研显示攒金用户约七成为女性：小额可积、有仪式感（打卡/晒图）、把「买包」的冲动换成「攒克」的满足——但手工录入与广告也是痛点，这正是沙丘想补的。', s:'金攒攒用户画像公开报道'},
  {tag:'攒金', q:'「奶茶换算克金」的魔力？', a:'把 15 元奶茶记成 0.02 克金，消费决策的参照系从「小钱」变成「我的塔」——心理账户被悄悄改写，冲动消费自然收敛。', s:'行为设计实践'}
];

/* ============ STORE ============ */
const STORE = {
  meta: {version: DUNE_VERSION, createdAt: null},
  settings: {
    theme: 'starry',
    lowMotion: false,
    sound: true,
    bgm: false,           // 背景音乐开关
    bgmVol: 0.35,
    autoLockMin: 10,
    quickCats: QUICK_DEFAULT.slice(),
    goldSource: { auto: true, manualGramCny: 825.0, usdtCny: 7.25 },
    llm: {enabled:false, baseUrl:'', apiKey:'', model:''},
    knowSeen: {}
  },
  ledger: [],
  wages: [],
  assets: { accounts: [], gold: [], stablecoin: [] },
  budgets: {},
  envelopes: {},
  judgments: [],
  snapshots: [],
  priceCache: {goldGramCny:null, fxUsdCny:null, spotUsdOz:null, usdtCny:null, usdtSrc:'manual', ts:0, src:'manual'},
  priceHistory: [],   // 每日快照 {date, goldGram, usdt}（本地累积，逐步成线）
  chartCache: {goldK:null, usdtLine:null, ts:0}
};

/* —— 格式化 —— */
function fmt(n, sign){
  if (n === null || n === undefined || isNaN(n)) return '--';
  const abs = Math.abs(Number(n)).toLocaleString('zh-CN', {minimumFractionDigits:2, maximumFractionDigits:2});
  if (sign && n > 0) return '+' + abs;
  if (sign && n < 0) return '-' + abs;
  return abs;
}
function fmtG(n){
  if (n === null || n === undefined || isNaN(n) || n <= 0) return '0';
  return n < 0.01 ? n.toFixed(4) : n.toFixed(3);
}
function fmtC(n){
  if (n === null || n === undefined || isNaN(n)) return '--';
  if (Math.abs(n) >= 10000) return (n/10000).toFixed(2) + '万';
  return n.toFixed(2);
}
function todayStr(){ return new Date().toISOString().slice(0,10); }
function monthStr(d){ const t = d || new Date(); return t.getFullYear() + '-' + String(t.getMonth()+1).padStart(2,'0'); }
function monthKeyOffset(m, k){
  const [y, mm] = m.split('-').map(Number);
  const d = new Date(y, mm-1+k, 1);
  return monthStr(d);
}
function monthLabel(m){ const [y, mm] = m.split('-'); return y + ' 年 ' + Number(mm) + ' 月'; }
function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
function dateSeed(){ const d = new Date(); return d.getFullYear()*372 + d.getMonth()*31 + d.getDate(); }

function gramPrice(){ return (STORE.priceCache && STORE.priceCache.goldGramCny) || STORE.settings.goldSource.manualGramCny; }
function usdtPrice(){
  const u = STORE.priceCache && STORE.priceCache.usdtCny;
  return u || STORE.settings.goldSource.usdtCny || 7.25;
}
function themeConf(){ return THEMES.find(t => t.id === STORE.settings.theme) || THEMES[0]; }
