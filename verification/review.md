# 本地 v3.3 主题模型精修验收

初始基线：main `7754b8328a25d6d5417680b472e03fd81d5959da`，新 clone；未复用昨日实现。
推送前已合入上游 v3.4/v3.5 `2ea1e4b`，保留最新 Android 版本与移动端适配；沙塔统一由 p8_world.js 实现，避免两套渲染循环。

## 已检查

- 1440×1000 桌面、390×844 手机，八主题各一张完整页面截图。
- 八套手机视口均无 document / viewRoot 横向溢出，记录见 mobile-checks.json。
- Canvas 模型与 SVG 背景使用原生几何绘制；不嵌入参考游戏素材。
- 点击崩塌与自动重筑；统一单循环，页面切换清理，离屏暂停；低动效首次/变化时才重绘。
- 演示收入 100：累计结余 11,485 → 11,585；演示支出 12.5：11,585 → 11,572.50。
- 计算器小数输入 12.5，细分切换，支出/收入环图切换；工资收入总计正确显示 15,900。
- 资产、预算、账本、工资、报表、设置均可以直接返回首页。
- 实际演示判决：91 分 buy；横梁最终 -9°，两吊盘反向 +9°；手机无横向溢出。
- 本地 /news 实际返回 HTTP 200，网页显示五条「实时获取」及获取时间；验证过手动刷新。切回原 8878 来源后遇到上游短时失败，最终页面正确显示核验快照及日期，没有误报实时成功。
- 验收发现同一巴菲特事件重复占四条，已增加事件去重与语录/悼念降权，并有回归测试；最终页面五条包含各自独立的事件。
- 15 项自动测试通过，见 tests.txt；全部 JS 源文件及合并脚本语法通过，Python 编译通过。
- 独立 gpt-6.2-astra 代码 review 已完成。修复演示 vault 隔离、新闻同源失败回退 8730、异常缓存、低动效重复绘制四项有效问题。
- 正式版加密与密码流程保留，浏览器未解锁真实账本；本轮业务交互验证使用隔离演示页。
- judgeLocalV2 与上游一致；模型高度采用累计记账结余，资产估值公式未改。

## 产物

- desktop-*.jpg、mobile-*.jpg：主题及对应页面截图。
- themes-overview.jpg：桌面八模型截图概览，保持截图比例。
- mobile-overview.jpg：八主题手机概览。
- desktop-news.jpg：五条新闻与刷新状态。
- tests.txt：15 项测试结果。

## 美术参考

研究参考界面的层次、轮廓和色彩，不复制游戏资产：

- [Stardew Valley 官方媒体](https://www.stardewvalley.net/media/)
- [Motion Twin 的 Dead Cells 页面](https://motiontwin.itch.io/dead-cells)
- [Nintendo 的 DAVE THE DIVER 截图](https://www.nintendo.com/de-de/Spiele/Nintendo-Switch-Download-Software/DAVE-THE-DIVER-2439847.html)

新闻离线核验来源为 DEFAULT_NEWS 中的原始新闻/机构链接，条目各带发布日期。
