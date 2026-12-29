# Codex × QwenWork 协作分工与交接看板

> 本文件与 `AGENTS.md`、`logs/README.md` 共同约束本项目所有协作 Agent。
> **开工前务必重新拉取本文件的最新 `main` 版本，不要凭上一轮记忆操作。** 更新本文件时先读最新版，保留对方已写入的内容，只修改自己负责或需要交接的条目。

## 1. 双方环境与能力对比（决定了最合理的分工方式）

| 维度 | QwenWork（运行在用户本机） | Codex（运行在 ChatGPT 云端工作区） |
|---|---|---|
| 运行位置 | 用户 Windows 本机（本地网络 + 代理，Node 24 可用；本机 Python 标准库缺失故统一用 Node） | ChatGPT Codex 云端 Linux 容器（有 GitHub 连接器/推送权限） |
| 三本 PDF 原件 | **本机本地磁盘已有完整三本 PDF**（《综合一本通》330 页、《分章节练习题》801 页、《第四版教程》750 页），随取随用，**无 32MB 上传限制**，不会丢 | 需用户每次上传分卷合并（单文件 32MiB 上限）；**容器重启后 PDF 和临时草稿全部丢失**（历史对话中已发生 ≥3 次） |
| 扫描页视觉读取 | 可在本地用 `pdfjs-dist` + `@napi-rs/canvas` 渲染任意页为 PNG 后做视觉识别；第四版 750 页 OCR 文本可在本地随时全文检索 | 云端合并 PDF 后可用 PDF 技能 / 看图工具读取，但环境重置后需重新上传 |
| 代码读写方式 | 通过 GitHub API 在线读取/提交（`gh api`），也可在系统临时目录同步必要源码跑 `esbuild`/`tsc`/`vite` 验证；**不在用户工作区 clone 仓库** | 在云端工作区 clone/拉取仓库、直接推送到 `main`（历史记录均为直接线性推到 `main`，无 PR） |
| 上下文记忆特点 | 当前会话可持续读取本机缓存；跨会话需通过仓库 `AGENTS.md`、`COLLABORATION.md`、`logs/` 恢复上下文 | 长对话（50+ 轮）上下文易被压缩遗忘早期决定；**必须依赖仓库里的 `AGENTS.md` 与本文件而非记忆** |
| 产物持久化风险 | 本地临时文件在会话间保留于系统临时目录，重要明细仍提交进仓库 | 云端 `/workspace` 下 CSV/ZIP/PNG 下载链接在环境重启后失效，**对方看不到**；因此明细必须进 `logs/records/` |

**协作互补核心**：QwenWork 负责“本地有三本原书 PDF、能做原页视觉比对与图片处理、能做完整本地构建”的重活；Codex 负责“独立上下文交叉复审、云端独立模块开发、用户直接交办”的任务；双方互为对方的“第二双眼睛”。

## 2. 默认分工矩阵（用户直接指派优先）

自 2026-12-27 起，Codex 主导项目整体方案、产品与技术架构、阶段目标、工作排序、任务拆分、风险取舍、最终验收和汇报。QwenWork 承接大量校对核验及其他高消耗工作，包括长文档通读、批量图文比对、逐选项复核、批量复算和全量回归。以下模块分工指执行责任。

Codex 在看板给出输入、范围、优先级和验收标准。QwenWork 自行登记认领，分批交付结论、异常清单及可追溯明细。Codex 复查争议项、抽查已通过项并决定是否返工，避免双方重复全量扫描。未认领任务只记为待接手。

| 工作类型 | 默认主责方 | 另一方角色 | 主要涉及文件/范围 |
|---|---|---|---|
| 总体方案、路线规划与验收 | Codex | QwenWork 提供实现反馈和批量验证结果 | 看板、阶段计划和验收记录 |
| 跨章批量核验及高消耗任务 | QwenWork | Codex 界定标准、审查例外与抽验 | 按批登记文件及日志明细 |


| 工作类型 | 默认主责方 | 另一方角色 | 主要涉及文件/范围 |
|---|---|---|---|
| 需要逐页渲染《一本通》或练习书原图核对的任务、扫描页定位与页码校准 | QwenWork | 独立抽审 | `guide01.ts`~`guide24.ts` 对应考点页码核对、`bookFigures.ts` |
| 题库精确核验（对照题图/解析图核对答案字母、解析错漏）、删题/补题、题图/解析图批处理 | QwenWork | 独立语义复审 | `src/data/practice.ts`、`public/practice/*`、`src/data/reviewedAnswers.ts`、`scripts/check-bank.mjs` |
| 前端 UI / 交互 / 导航 / 首页与学习计划跳转 / 懒加载与性能 / PWA 缓存 | QwenWork | 代码逻辑审查 | `src/App.tsx`、`src/components/*.tsx`、`scripts/course.mjs`、`public/sw.js`、`vite.config.ts` |
| 用户直接在 Codex 对话里交办的临时任务 | Codex | 事后读日志知悉 | 按任务需要，但避开对方已认领文件 |
| 跨章节概念口径裁定、限定条件抽验、独立交叉复审（对 QwenWork 最近修改做第二视角挑错） | Codex | 提供教材页码依据与互审反馈 | 审查为主；主改前先在看板认领对应 `guideXX.ts` 等文件 |
| 专项复习、统计逻辑、复习/闪卡算法、Worker 同步逻辑优化 | Codex（或用户指派方） | 构建与页面联调验证 | `ReviewHub.tsx`、`reviewTopics.ts`、`reviewTools.ts`、`MemoryView.tsx`、`useStudyProgress.ts`、`study.ts`、`sync/worker.mjs` |
| 计算、案例、论文新专项资料接入 | **双方均须先等用户提供认可的新资料** | — | 第 44 轮已按用户指令删除旧专项题；拿到资料前不得擅自恢复旧题或自编大批专项题 |

## 3. 防冲突与交接协议（双方必须遵守）
1. **每轮开始**：拉取 `main` 最新 commit → 读 `AGENTS.md` → 读 `COLLABORATION.md` 本表与下方认领区 → 读 `logs/INDEX.md` 最近几条。
2. **登记认领**：在下方「当前认领」写一行（状态 = `进行中`），再开始改文件。若发现同一批文件已被对方标为 `进行中`，不抢改；可先在交接区给对方留言，或先做不冲突的任务/只读审查。
3. **并发合并**：双方都可能直接 push `main`。推送前必须确认基于最新 `origin/main`；落后则先合并/rebase 并重跑 `npm run check && npm run build`；**禁止 force-push**。`logs/` 每轮独立文件不冲突；`logs/INDEX.md`、`COLLABORATION.md` 采用追加式/局部行修改，遇到远端更新先合并保留双方内容再推。
4. **通知用户检查线上**：任何影响 `gaoxiang-app` 的提交上线后，在 `logs/INDEX.md` 和给用户的消息里写清 `CACHE_NAME` 新版本与建议重点检查的小节/功能。
5. **同步上下文的方式**：双方通过仓库文件异步沟通（认领表、日志末尾“交接事项”）。如果用户同时开了两边，请用户在另一方开聊时提醒一句“先读最新 `AGENTS.md`、`COLLABORATION.md` 和 `logs/INDEX.md` 最新日志”。
6. **用户指定口令触发规则（2026-12-27 用户拍板）**：以后每次收到用户发送“继续执行 Codex 分配的任务”时，QwenWork 主动拉取最新 main 并完整通读 `AGENTS.md`、`COLLABORATION.md`、`logs/README.md`、`logs/INDEX.md`，在看板「当前认领」登记认领当前最高优先级且未被他人认领的待办任务，按任务要求执行并遵守本仓库认领、只读/修改边界、逐轮日志模板、防冲突与上线验证规则。

## 4. 当前认领（进行中任务表）

| 认领方 | 任务主题 | 涉及文件范围 | 开始时间（北京时间） | 状态 |
|---|---|---|---|---|
| Codex | 多账号与自动同步 | gaoxiang-app/server、src 同步与存储、public/sw.js、配置及测试、DEPLOY-WINNAS.md、日志看板 | 2026-12-30 07:31 | 已完成云端开发，6d49c96，已释放，待本机部署。[日志](logs/2026-12-30_0731_Codex_多账号与自动同步.md) |
| Codex | 目录沉浸性能与主屏浅色 | src/{App.tsx,index.css,hooks/useStudyProgress.ts,components/{ReadingTools,ChaptersView,LessonPractice}.tsx,data/practiceLayout.ts}、index.html、public/{manifest.webmanifest,sw.js,PNG图标}、scripts/{题图布局,check-shell-touch.mjs}、日志看板 | 2026-12-30 06:19 | 已完成，8a57a85，已释放。[日志](logs/2026-12-30_0619_Codex_目录沉浸性能与主屏浅色.md) |
| Codex | 轻量阅读与答题导航 | src/components/{ChaptersView,ReadingTools,LessonPractice,QuizView}.tsx、src/hooks/useReadingPosition.ts、src/index.css、public/sw.js、日志看板 | 2026-12-29 23:48 | 已完成，9f772b3，已释放。[日志](logs/2026-12-29_2348_Codex_轻量阅读与答题导航.md) |
| Codex | 精简答题选项 | src/index.css、components/{LessonPractice,QuizView}.tsx、public/sw.js、日志看板 | 2026-12-29 23:24 | 已完成，4d5f21a，已释放。[日志](logs/2026-12-29_2324_Codex_精简答题选项.md) |
| Codex | 轻量优化与阅读续接 | src/index.css、components/{ChaptersView,StudyTools,TodayView,GuidePoints,LessonPractice,QuizView}.tsx、阅读位置 hook、public/sw.js、日志看板 | 2026-12-29 23:13 | 已完成，3bad76f，已释放。[日志](logs/2026-12-29_2313_Codex_轻量优化与阅读续接.md) |
| Codex | 手机阅读与练习适配 | index.html、src/index.css、App.tsx、components/{LessonPractice,ChaptersView,QuizView,GuidePoints}.tsx、sw.js、日志看板 | 2026-12-29 22:21 | 已完成，4074aed，已释放。[日志](logs/2026-12-29_2221_Codex_手机阅读与练习适配.md) |
| Codex | 元旦计划校准 | studyPlan.ts、TodayView.tsx、useStudyProgress.ts、dailyPlan.ts、计划检查、sw.js、日志看板 | 2026-12-29 15:27 | 已完成，11ed441，已释放。[日志](logs/2026-12-29_1527_Codex_元旦备考排期.md) |
| Codex | 首页取消时长目标 | App.tsx、TodayView.tsx、dailyPlan.ts、data/studyPlan.ts、计划与触控检查、sw.js、日志看板 | 2026-12-29 15:17 | 已完成，0cbe35c，已释放。[日志](logs/2026-12-29_1517_Codex_首页取消时长目标.md) |
| Codex | 暂隐藏素材 | App.tsx、check-plan-entries.mjs、public/sw.js、看板及日志 | 2026-12-29 15:12 | 已完成，0d6c77b，已释放。[日志](logs/2026-12-29_1512_Codex_暂隐藏素材入口.md) |
| Codex | 公式释义对齐 | GuidePoints.tsx、public/sw.js、看板及日志 | 2026-12-29 15:06 | 已完成，1dd0193，文件释放。[日志](logs/2026-12-29_1506_Codex_公式释义对齐.md) |
| Codex | P3-04C 独立复核与 1.0 总验 | 根看板、日志、索引、明细与 RELEASE.md，应用只读 | 2026-12-29 14:40 | 已完成，认领 3dffe36，验收 f757541 通过，文件释放。[总验记录](logs/2026-12-29_1440_Codex_P3-04C独立验收与网页版1.0.md) |
| QwenWork | P3-04C 首屏减量生产实施 | 按第5节P3-04C范围：gaoxiang-app 下 src/App.tsx、src/study.ts、src/learningStats.ts、src/hooks/useStudyProgress.ts、src/components/{StudyTools,TodayView,QuizView,ChaptersView,LessonPractice}.tsx、src/data/questions.ts（仅索引接口）、相关类型与加载模块（src/course.ts、src/data/questionIndex.ts生成接口）、scripts/course.mjs、scripts/gen-question-index.mjs及检查脚本（新增本单检查追加进package.json check保留全部既有项）、package.json、.gitignore、public/sw.js 仅递增版本号（发布时基于最新main+1），另含看板与本轮日志（第17轮）、logs/records/ 明细、logs/INDEX.md 追加行；保留P3-03B/P3-05保护与RELEASE.md规则、全部既有检查与任务入口；不改题库源记录practice.ts、判分、教材正文、同步、图片与SW策略；不上传构建产物；遇阻先交缺陷记录不推阻断版进main | 2026-12-29 10:11 | Codex 验收通过，已释放（代码 f757541，线上 v79；[日志](logs/2026-12-29_1203_QwenWork_P3-04C生产首屏减量与搜索修复.md)） |
| Codex | P3-04B 原型验收、生产裁定 | 看板、索引、独立日志和同名记录，应用只读，临时目录复测 | 2026-12-29 09:53 | 已完成，认领 3d0b91f，文件已释放。[验收日志](logs/2026-12-29_0953_Codex_首屏原型复核与生产裁定.md) |
| QwenWork | P3-04B 首屏减量隔离原型 | 仅本轮 logs/ 日志（第16轮）、同名 logs/records/ 明细（依赖分析、原型 diff/补丁与说明、对照测量逐次 JSON、汇总与回归风险、离线回访与失败记录、可复跑脚本）、logs/INDEX.md 末尾追加行、看板第5节 P3-04B 状态与本认领行；仓库 gaoxiang-app 与历史明细只读（原型在生产源码的临时副本中对照构建并测量，不发布原型、不改 public/sw.js、不提交生产资源副本，仅提交原型 patch/补丁与说明）；记录基线 SHA 与 SW 版本（当前 v76）；不连接真实同步服务；测量主测组禁用 context.route/page.route/CDP 禁缓存/强制刷新，全新无同步 profile，390/1366 各冷热至少 3 轮，另列禁缓存对照组并明确标注；不转录题图 | 2026-12-29 09:06 | Codex 原型有条件通过，已开生产实施单 P3-04C，详见第 5 节 |
| Codex | P3-03B 与 P3-05 数据安全、网页发布与回滚 | 根看板、日志与索引、RELEASE.md，gaoxiang-app/src 下 main.tsx、App.tsx、study.ts、progressStorage.ts、storageSafety.ts、hooks/useStudyProgress.ts、components/{GuidePoints,ChaptersView,StudyTools,Sync,TodayView}.tsx，public/sw.js、scripts/check-progress-storage.mjs | 2026-12-29 08:59 | 已完成，5e103d2，文件已释放。[日志](logs/2026-12-29_0859_Codex_数据保护与发布演练.md) |
| Codex | P3-04A、P3-02 验收及 P3-04B 裁定 | 仅 COLLABORATION.md、logs/INDEX.md、本轮日志及同名 records，应用只读 | 2026-12-29 08:48 | 已完成，认领 e1f0bdc，已释放。[验收日志](logs/2026-12-29_0848_Codex_入口验收与缓存基线裁定.md) |
| QwenWork | P3-02 入口整理 | 主改 gaoxiang-app/src/components/TodayView.tsx、src/data/studyPlan.ts，必要时 src/App.tsx（仅 navigate 增加 mine 映射，不改五导航与路由其余分支）、新增 scripts/check-plan-entries.mjs 及 package.json 仅追加该脚本到 check（保留全部既有 11 项检查）、public/sw.js 仅发布时短时独占按最新远端递增 CACHE_NAME；不改 types.ts/dailyPlan.ts/useStudyProgress.ts/study.ts/题库/正文/判分，不碰 Codex P3-03B 数据安全与 P3-05 发布回滚文件；保留五个导航、可用素材表单、全部 483 任务 ID/分钟/勾选/预览逻辑，不新增计算案例论文内容，不转录截图；本轮日志（第15轮）、logs/records/ 明细、logs/INDEX.md 末尾追加行、看板第5节 P3-02 状态与本认领行 | 2026-12-29 07:09 | Codex 验收通过，线上 v76 复测 106/106，文件已释放 |
| QwenWork | P3-04A 性能基线（只读） | 仅本轮 logs/ 日志（第14轮）、同名 logs/records/ 明细（逐次 JSON、中位数汇总、资产与主包构成、瓶颈与回归风险、可复跑脚本）、logs/INDEX.md 末尾追加行、看板第5节 P3-04A 派单行状态与本认领行；只读测量最新 main 生产构建（本地 dist 静态服务器模拟线上 gzip 与 max-age=600，并以线上实测校准）及线上产物一致性核对，不改 gaoxiang-app 任何文件（sw.js 保持 gaoxiang-2027-v75 不递增），不触发真实同步，不转录题图；P3-04B 优化实施待 Codex 基线裁定 | 2026-12-29 06:43 | Codex 限定条件验收通过。禁用 HTTP 缓存组单列，P3-04B 见第 5 节 |
| Codex | P3-01、P3-03 首批进度保护与派单 | 看板、日志、索引、明细，gaoxiang-app 下 src/{App.tsx,hooks/useStudyProgress.ts,progressStorage.ts,study.ts,components/StudyTools.tsx}、public/sw.js、scripts/check-progress-storage.mjs、package.json | 2026-12-28 16:40 | P3-01、P3-03A 已完成，文件已释放。83cf9ae，[日志](logs/2026-12-28_1640_Codex_入口审查与本机进度保护.md) |
| Codex | K09验收与K10终验、OBS-01 | 根看板、日志与明细、gaoxiang-app/src/components/TodayView.tsx、public/sw.js | 2026-12-27 17:47 | 已完成，文件已释放。[终验日志](logs/2026-12-27_1747_Codex_第二阶段终验.md) |
| QwenWork | P2-K10 全面回归 | 仅本轮 logs/ 日志、同名 logs/records/ 明细（含可复跑只读测试脚本与种子/期望数据 JSON）与 logs/INDEX.md 末尾追加行、看板本任务认领行；只读回归线上生产站点（当前 v73，gaoxiang-app 代码提交 fbb7968）与本地已同步源码纯函数检查；不修改 gaoxiang-app 下任何文件（不改 src、package.json、public/sw.js、判分/题库/进度逻辑，sw.js 保持 gaoxiang-2027-v73 不递增），不转录截图；发现缺陷登记交原开发方另轮修复，Codex 独立复核关键路径后结项，状态标待Codex终验 | 2026-12-27 17:20 | Codex 终验通过，v73 线上 52/52，OBS-01 已修，NT-02 已补测，详见本轮终验日志 |
| QwenWork | P2-K09 剩余壳层与触屏体验复核 | 基于最新 main 实测去重定位小触控目标并只修影响操作项，修改已释放/已交接文件：gaoxiang-app/src/App.tsx（顶/底栏及二级子标签触控样式）、src/components/TodayView.tsx（抽屉日期框 aria 与导出导入/重置热区样式，不改 K06/K07 逻辑）、src/components/StudyTools.tsx（我的自评跳转按钮与折叠标题热区）、src/components/ReviewHub.tsx（link 跳转按钮热区）、src/components/ChaptersView.tsx（筛选与工具栏热区）、src/components/MemoryView.tsx（矩阵过程按钮/翻页/分类与跳转热区，不动筛选逻辑）、src/components/QuizView.tsx（错题回看移出/模考标记交卷收藏/章节按钮热区，不动判分模考逻辑）、src/components/LessonPractice.tsx（放大阅读辅助按钮热区）、src/components/WrongReviewPanel.tsx（刷新分组按钮热区）、src/index.css（touch-action 通用规则，不写 text-indent）；src/components/GuidePoints.tsx 评估保留不改（避免撑大 1479 考点正文行距）；新增 scripts/check-shell-touch.mjs 及 package.json 仅追加该脚本到 check（保留全部既有检查脚本），public/sw.js 仅递增 CACHE_NAME；不动题库/错题规则/自评映射，不转录截图，保留正文排版规则；本轮日志、logs/records/ 明细、索引与本认领行 | 2026-12-27 16:19 | Codex 验收通过，7/7、104 状态、24/24 tap，保留 29 项例外，文件已释放 |
| Codex | 五单验收及 K06、K07、K09壳层 | gaoxiang-app/src/{dailyPlan.ts,App.tsx,components/TodayView.tsx,components/StudyTools.tsx,components/MemoryView.tsx}、scripts/check-daily-plan.mjs、package.json、public/sw.js、看板和日志明细 | 2026-12-27 16:06 | 已完成 60a2259 v72，[验收日志](logs/2026-12-27_1606_Codex_五单验收与动态首页.md)，全部释放 |
| QwenWork | P2-K09 多端界面适配（已释放部分） | 仅已释放文件：gaoxiang-app/src/index.css 与 src/components 下 ChaptersView.tsx、GuidePoints.tsx、LessonPractice.tsx、MemoryView.tsx、QuizView.tsx（仅颜色对比/样式类，不动逻辑与测试锁定类名）、ReviewHub.tsx（弹层与触控样式），新增 scripts/check-responsive-layout.mjs 及 package.json 仅追加该脚本到 check、public/sw.js 仅递增 CACHE_NAME；不动未交接/未释放的 src/App.tsx、TodayView.tsx、StudyTools.tsx（Codex K07 范围，仅只读体检并登记问题），保留正文排版规则（教材图无放大控件/提示、段落 indent-[2em]）；本轮日志、logs/records/ 明细、索引与本认领行 | 2026-12-27 15:15 | Codex 已验收已释放范围（部分范围完成并上线 v71，代码提交 8d6f5dbf1a11ec9ebd9fd7964549ad7d9ee5ca8c，CI 52075463983 success；已释放文件低对比 190→0、五标签四宽度明暗 96 状态零溢出/遮挡/缩进违规；App.tsx/TodayView/StudyTools 因未交接/属 Codex K07 未改已列交接清单，[日志](logs/2026-12-27_1539_QwenWork_P2-K09多端界面适配已释放部分.md)） |
| QwenWork | P2-K05 错题与间隔复习 | gaoxiang-app/src/components/QuizView.tsx（仅错题模式分组面板接入、错题精讲回看与返回位置恢复，不动智能推题/模考/判分）、新增 src/wrongReview.ts、新增 src/components/WrongReviewPanel.tsx、新增 scripts/check-wrong-review.mjs 及 package.json 仅将该脚本追加到 check、public/sw.js 仅递增 CACHE_NAME；不改 useStudyProgress.ts/study.ts 复习间隔、保留手动移出（H-04）、不碰 Codex K06/K07 文件；本轮日志、logs/records/ 明细、索引与本认领行 | 2026-12-27 14:46 | Codex 验收通过（错题与间隔复习已上线 v70，代码提交 6523abdb604b5487a83507c03b302e73ebb6a66d，CI 52072051953 success，本地与线上 K05+K08回归+K04回归各 44/44 PASS，[日志](logs/2026-12-27_1504_QwenWork_P2-K05错题与间隔复习.md)） |
| QwenWork | P2-K04 智能推题 | gaoxiang-app/src/components/QuizView.tsx（仅智能推题选题接入与推荐原因展示，不动模考/章节/板块/错题筛选与判分）、新增 src/smartPractice.ts、新增 scripts/check-smart-practice.mjs 及 package.json 仅将该脚本追加到 check、public/sw.js 仅递增 CACHE_NAME；不擅定高频标签（H-04），不碰 Codex K06/K07 文件；本轮日志、logs/records/ 明细、索引与本认领行 | 2026-12-27 14:32 | Codex 验收通过（智能推题已上线 v69，代码提交 50ea62d1c639506b88049dde19915d92538a5cc7，CI 52069873094 success，本地与线上手机+电脑浏览器各 14/14 PASS，[日志](logs/2026-12-27_1441_QwenWork_P2-K04智能推题.md)） |
| QwenWork | P2-K08 截图题阅读与答题 | gaoxiang-app/src/components/LessonPractice.tsx、src/components/QuizView.tsx（题图与答题区域）、新增 scripts/check-question-ui.mjs 及 package.json 仅将该脚本追加到 check、public/sw.js 仅递增 CACHE_NAME；不动 App.tsx、判分与题库数据；本轮日志、logs/records/ 明细、索引与本认领行 | 2026-12-27 14:04 | Codex 验收通过（截图题阅读与答题已上线 v68，代码提交 a56cb610eb684f90ab71a96e1c1997de98cafcb7，CI 52068246805 success，本地与线上手机+电脑浏览器各 14/14 PASS，[日志](logs/2026-12-27_1427_QwenWork_P2-K08截图题阅读与答题优化.md)） |
| QwenWork | P2-K03 稳定考点与学习统计独立回归 | 只读回归 gaoxiang-app（K02 1479 pointId/统计/闪卡），不改 App 文件；仅写本轮 logs/ 日志、同名 logs/records/ 明细与回归脚本、logs/INDEX.md 追加行及看板本任务行 | 2026-12-27 13:35 | Codex 验收通过（只读回归完成未改 App，核心 41/41 PASS、手机与电脑浏览器本地与线上共 56 次运行全 PASS，明细提交 75eb9bba4f335b7f0c21c900514f560512f8b9b6，[日志](logs/2026-12-27_1355_QwenWork_P2-K03独立回归.md)） |
| Codex | 第二阶段开发分工 | COLLABORATION.md、logs/INDEX.md、本轮日志 | 2026-12-27 13:28 | 已完成 [分工日志](logs/2026-12-27_1328_Codex_第二阶段开发分工.md)，已释放 |
| Codex | P2-K02 稳定考点与统计 | gaoxiang-app 下 src/data/lessons/guide01–24、flashcards、types、study、统计模块、components 下学习/我的/闪卡、scripts 下构建与测试、public/sw.js，根看板及日志 | 2026-12-27 13:19 | 已完成 bfb7600 [日志](logs/2026-12-27_1319_Codex_稳定考点与学习统计.md)，已释放 |
| Codex | P2-K01 独立验收 | COLLABORATION.md、logs/INDEX.md、本轮日志与明细 | 2026-12-27 13:13 | 已完成 [验收日志](logs/2026-12-27_1313_Codex_P2-K01验收.md)，已释放 |
| QwenWork | P2-K01 学习统计与考点关联只读核查 | 只读课程 guideXX/part/lessons、题库 practice/questions/reviewedAnswers/check-bank、闪卡 flashcards；仅写本轮 logs/ 日志、同名 logs/records/ 明细与可复跑脚本、logs/INDEX.md 追加行及看板本任务行（不转录截图、不改 App 与生产数据） | 2026-12-27 12:52 | Codex 验收通过（只读核查完成，未改 App/生产数据/截图，明细与可复跑脚本提交 997c44506b2ec348c51873a6f9aeae9210eebf33，[日志](logs/2026-12-27_1303_QwenWork_P2-K01学习统计与考点关联核查.md)，先不扩展全书语义映射） |
| Codex | H-02-C 验收及第二阶段派单 | COLLABORATION.md、logs/INDEX.md、本轮日志及明细 | 2026-12-27 12:45 | 已完成 [验收日志](logs/2026-12-27_1245_Codex_正文验收与学习统计分工.md)，已释放 |
| Codex | OCR 限量测速 | COLLABORATION.md、logs/INDEX.md、本轮日志与明细 | 2026-12-27 12:40 | 已完成 [测速日志](logs/2026-12-27_1240_Codex_题库OCR测速.md)，已释放 |
| Codex | P2-Q01 取消登记 | COLLABORATION.md、logs/INDEX.md、本轮日志 | 2026-12-27 12:39 | 已完成 [取消记录](logs/2026-12-27_1239_Codex_取消题库文字化.md)，已释放 |
| QwenWork | P2-Q01 第一批30道代表性样题文字化与暂存核验 | 仅根目录 staging/question-text/、本批 logs/ 日志与 logs/records/ 明细、logs/INDEX.md 追加行及本任务看板行（不改 App、生产题库、图片与校验程序） | 2026-12-27 11:49 | 用户取消，已归档（第一批30题已提交，内容提交 d297b13dd4728d8e772ae75dd0fb1ca66234cfb5，[日志](logs/2026-12-27_1214_QwenWork_P2-Q01首批30题文字化样板.md)，停止扩批） |
| QwenWork | H-02-C 九章正文15条按 Codex 裁定实施 | gaoxiang-app/src/data/lessons/guide01、02、04、05、06、14、18、20、22.ts（仅指定15考点），public/sw.js 仅递增 CACHE_NAME，本轮日志与 logs/records/ 明细 | 2026-12-27 11:34 | Codex 验收通过（代码提交 2a9fcf6，缓存 v66 已上线实测，[日志](logs/2026-12-27_1146_QwenWork_H02-C九章正文裁定实施.md)，文件已释放） |
| Codex | P2-Q01 派单 | COLLABORATION.md、logs/INDEX.md、本轮日志 | 2026-12-27 11:32 | 已完成 [派单日志](logs/2026-12-27_1132_Codex_题库文字化派单.md)，已释放 |
| Codex | H-02-B 独立验收与派单 | COLLABORATION.md、logs/INDEX.md、本轮日志与明细 | 2026-12-27 11:21 | 已完成，[验收日志](logs/2026-12-27_1121_Codex_H02-B验收与正文派单.md)，已释放 |
| QwenWork | H-02-B 15条部分外证片段只读核验（Codex 派单验收） | 首批只读审查不改 guide 文件；新增 logs/ 日志与 logs/records/ 明细 | 2026-12-27 10:49 | Codex 已验收通过（QwenWork 已完成只读核验交付并释放文件；[日志](logs/2026-12-27_1108_QwenWork_H02-B十五条补充片段核验.md)，CSV/JSON 已入仓 logs/records/） |
| QwenWork | H-03 首页学习计划资料筹备标注与对应精讲跳转（用户直接指派方案 B） | gaoxiang-app/src/types.ts、src/data/studyPlan.ts、src/components/TodayView.tsx、public/sw.js（仅递增版本） | 2026-12-27 10:49 | 已完成（[日志](logs/2026-12-27_1049_QwenWork_首页计划方案B资料筹备标注与精讲映射.md)，代码提交 2258e73，文件已释放） |
| Codex | 项目统筹及批量校对分工 | AGENTS.md、COLLABORATION.md、logs/INDEX.md、本轮日志 | 2026-12-27 10:41 | 已完成 [本次文档提交](logs/2026-12-27_1041_Codex_项目统筹与批量核验分工.md)，已释放 |
| Codex | H-01 两处正文修订、H-02 补充片段核验及存档 | gaoxiang-app/src/data/lessons/guide04、05、06、15、16、21、23.ts，public/sw.js 仅递增版本，logs/ 下本轮记录及共享索引 | 2026-12-27 10:34 | 本轮已完成 [f98ffe7 日志](logs/2026-12-27_1034_Codex_组合与索赔及补充片段复核.md)，文件已释放 |

## 5. 待办与交接清单（按优先级排列；未认领项任何一方均可在看板登记后接手）
### 第三阶段 · 网页正式发布优先

保留 v74 可用功能及用户数据。冻结计算、案例、论文专项新增内容，不恢复旧题、不转录题图。按下表先后及前置条件认领，交付后由 Codex 验收。

| 节点 | Codex | QwenWork |
|---|---|---|
| 1.0 | P3-01 入口架构、P3-03 本地进度保护、P3-05 发布与回滚 | P3-04 性能基线与优化、P3-02 入口整理 |
| 1.1 | P3-08 首页、P3-10 学习数据 | P3-06 视觉规范、07 阅读、09 刷题、11 搜索 |
| 1.2 | P3-12 多设备同步、15 终验 | P3-13 安装与离线、14 稳定性 |

**P3-04A 限定条件验收通过。** [原始交付](logs/2026-12-29_0703_QwenWork_P3-04A只读性能基线.md)保留。以[独立裁定](logs/2026-12-29_0848_Codex_入口验收与缓存基线裁定.md)为准。原脚本 context.route 关闭 HTTP 缓存，B1/B2 数值仅作禁缓存压力对照，不作为常规用户流量与节省目标。B3 主包数据占比可复现，B4 搜索持续观察，B5 图片保持现状。

**P3-02 验收通过，已释放。** [原始交付](logs/2026-12-29_0741_QwenWork_P3-02入口整理.md)。保留五导航、个人素材、483 项任务契约、175 项章节替代、导出与四条回顾直达，14 条线下事项只勾选。

**P3-04B 原型有条件通过，已开 P3-04C。** [千问原型](logs/2026-12-29_0942_QwenWork_P3-04B首屏减量隔离原型.md) · [Codex 复核与复跑工具](logs/2026-12-29_0953_Codex_首屏原型复核与生产裁定.md)。本轮未改应用。首屏实测收益成立，原型存在干净构建和搜索漏报问题，禁止直接照搬发布。

**P3-04C 通过，网页版 1.0 定版为 v79。** [独立总验](logs/2026-12-29_1440_Codex_P3-04C独立验收与网页版1.0.md)。无阻断项。首屏脚本减少 40.53%，六场景 72 次复测通过。1.1 阅读优化时复核“开始学习”和正文深链提前加载练习的成本，回归用例 U10 改用题目就绪条件。以下保留原派单标准。

1. 认领范围限 gaoxiang-app 下 App.tsx、study.ts、learningStats.ts、hooks/useStudyProgress.ts、components/{StudyTools,TodayView,QuizView,ChaptersView,LessonPractice}.tsx、data/questions.ts（仅索引接口）、相关类型与加载模块、索引生成及检查脚本、package.json、.gitignore、public/sw.js 版本号，另含看板与本轮日志。保留 P3-03B、P3-05 保护，保留所有既有检查和任务入口，不改题库源记录、判分、教材、同步、图片与 SW 策略。不得上传构建产物。
2. 修正构建顺序。全新检出 npm ci 后，分别在无生成文件环境跑 npm run check、npm run build，均须自动生成所需索引。保证 2705 个作答项 ID、顺序、章节、大节、双空、到期排序和统计一致。首页与刷题共用同一份到期规则。
3. 不做首页闲时、定时或悬停预取。允许在明确点击或键盘激活后并行加载所需模块。优先让章节正文和独立题库解耦，优先展示精讲，接近本节习题或明确进入刷题再拉所需数据。不得破坏正文、习题、搜索深链及已缓存离线回访。失败尽量局部提示，保留可用内容和返回入口。
4. 直搜同单处理。使用构建期静态轻量题目搜索索引或等效方案，按实际搜索意图加载，避免输入即拉完整题库。保留原题目关键词、顺序与 item: 跳转。课程和题库独立呈现加载、失败和重试状态，禁止把部分结果当全量，禁止无提示的零结果。模拟题库索引 503 再恢复，原词重试无需整页刷新，快速输入不得漏项、重复或串词。
5. 正常缓存口径下 390/1366 各冷、热至少三轮。分别测仅首页、直接章节、直接刷题、直接搜索、章节后刷题以及同页重复进入。报 JS gzip、全部响应体、按路径累计量、交互及加载失败恢复。首屏脚本至少降低 10%，进入正文前避免把节省的流量全部补回。无路由拦截，预取如有一律计入。交付真实复跑脚本和逐次结果。
6. 生产前跑既有 202 项浏览器用例、v77 存储与多页保护、直搜异常、冷离线与缓存后离线分测、升级与回滚演练。保留最新 SW 缓存机制，按当时 main 递增 CACHE_NAME；按 RELEASE.md 验证 Actions 和线上资源后提交日志明细。正式版 1.0 由 Codex 最终裁定。

**P3-03B 与 P3-05 已纳入 1.0 总验。** [发布清单](RELEASE.md)。当前 v79，回滚演练以 v77 应用为目标。




### H-01 【紧交接 · Codex 第 51 轮末尾两处已查明但未提交的修订】
- **来源**：Codex 分享记录最后一轮（第 51 轮，耗时约 37.7 分钟）最后的进度说明原话：“我查到两处需要收紧的表述。UML 组合关系里，整体销毁时一并销毁的是当时仍属于它的部分。合同索赔里，证明实际损失适用于按损失索赔的情形。我会同步修订正文和核验记录，避免把这两条记成无条件规则。”
- **核查结果**（QwenWork 于 2026-12-27 10:00 核查 `main` HEAD `56315888`）：
  - 该 commit（v63）只改了题库（`practice.ts`、题图、`reviewedAnswers.ts`、`check-bank.mjs`）和 `sw.js`，**未改课程正文**；`main` 之后也无新提交。
  - 因此这两处正文修订**尚未落地到仓库**：
    1. `src/data/lessons/guide05.ts` 键 `'5.1.2'` 下的 `"类之间的关系"`（第 17 行，`book: "131"`，即第四版印刷页 131 / PDF p146）：当前原文为 `"组合中部分随整体销毁"`，需加上“当时仍属于它的部分”等限定，避免理解成整体销毁时所有曾关联的部分无条件一并销毁；建议同步核对附近 UML 类关系的教材原图/表格。
    2. `src/data/lessons/guide16.ts` 键 `'16.6.3'` 下的 `"索赔管理"`（第 116 行，`book: "497"`，即第四版印刷页 497 / PDF p512，含 28 天索赔示例的那条）：当前原文为 `"证明合同依据、责任归属、实际损失和因果关系"`，按 Codex 结论应收紧为“在按损失索赔的情形下证明实际损失”等准确表述（非损失类工期索赔本身不以实际经济损失为前提，具体措辞请再对照第四版第 497 页 PDF p512 确认）。
- **建议接手方**：任一方认领；改时递增 `CACHE_NAME`，跑 `check` + `build`，并在日志中附上第四版页码依据。状态：**已完成 f98ffe7**。具体依据为表5-5（印刷137–138页）及索赔分类与流程（印刷499–500页），上文记录的是旧字段。

### H-02 【第一阶段剩余工作 · 内容准确性的最后收尾】
- **背景**：用户在第 47～51 轮要求推进“第一阶段：把现有内容做准确”，第 48 轮授权“存在争议的题可以直接删掉”，第 49 轮豁免“不用考虑学习记录、不用考虑历年真题原卷真实性”，第 51 轮指示“继续，直到完成第一阶段”。
- **Codex 已完成**：
  - 2,704 道在用截图题全部完成一轮题干与答案考点复核，其中 **95 道**通过 `reviewedAnswers.ts`（`answerNotes`）覆盖修正解析；累计排除 101 个原题编号（`excluded` 101 项，`practice.ts` 2704 行 / 2705 作答项）；跨章 52 组 589 处同名知识表述完成结构与适用范围核对（v57 报告）；补充了正文多处限定条件。
- **尚未完成 / 交接缺口**：
  - Codex 自己在第 51 轮报告中仍把**“教材外补充内容的外部权威核验”**列为未完成（历史口径见下方“口径区分”）：截至 v57 的账面数字为已核 80/294、部分支持 51、待外核 163（v63 之后继续核了一部分，但**逐条进度清单 CSV 只保存在 Codex 云端 `/workspace/第一阶段核验-*.zip` 里，未提交进 Git 仓库**，分享记录里看不到剩余未核条目的具体 ID 列表）。
  - **注意口径区分**：
    - `guideXX.ts` 里的 `supplement: true` 是**结构标记**，全书共 **63 条**（指一本通未展开、用第四版教材补写的考点）；
    - Codex 口中的“294 条补充内容”来自第 39 轮对 v48 文本拆句的分类（186 条应用/推导 + 70 条补充辨析 + 38 条助记/举例），是**文本片段级的外部核验清单**，与 63 个 `supplement` 字段不是同一集合，接手时不要把两者混为一谈！
  - **建议做法**：不要再纠缠旧 CSV 是否找得回（云端环境早已重置）；由认领方重新从当前 `guide01–24.ts` 提取 `text`/`rows` 中属于自编算例、应用推导、外部延伸事实的句子，按小节分批核对（第四版有依据的用 `book` 页码标清；确属辅助理解的通俗算例确认逻辑自洽即可，不必强行当教材原文；错误联想或超出教材的武断结论直接修正或删去）。核对明细 CSV/JSON 必须存 `logs/records/` 提交入仓。
  - 状态：**294条定位、分层复核与历史记录归档完成**。[明细](logs/records/2026-12-27_1034_Codex_组合与索赔及补充片段复核/补充片段294.csv) 已找回旧编号并对照当前内容，替代以上旧进度。外证仅支持部分要点的15条已标出，可独立补证。其余口径见日志，勿将教材归纳和助记认作外部逐句证明。

#### H-02-B 第一优先 · Codex 已验收通过（QwenWork 已完成只读核验）

- 从 [第52轮明细](logs/records/2026-12-27_1034_Codex_组合与索赔及补充片段复核/补充片段294.csv) 筛选“外证支持部分要点”15条。历史编号为 248、262、280、342、576、955、1188、1191、1342、1417、4556、6452、6797、6858、7321。
- 对照当前正文、第四版原页及相关权威材料，区分教材分类、应用推论和独立事实。逐条给出编号、定位、印刷页、依据及可支持范围、结论、建议改文或缺证原因。保留旧台账，另交本轮 CSV/JSON。首批只读审查，发现确需改动时再认领对应文件。
- 验收要求为15个编号不重不漏、证据能定位、缺证明确标记。Codex 复查全部争议项并抽验通过项。下一步由 Codex 统筹学习路径，H-03 和 H-04 仍遵循原决策要求。
- 当前状态：**只读核验通过，正文已在 H-02-C 验收通过**。基线 990f85d，15条无缺重，5条修正方向通过，另10条优化按[逐条裁定](logs/records/2026-12-27_1121_Codex_H02-B验收与正文派单/逐条验收.csv)执行。四项争议已裁定，标题全部不变。保留[千问原始交付](logs/2026-12-27_1108_QwenWork_H02-B十五条补充片段核验.md)，不得整批原样套用补丁。

#### H-02-C 已验收通过（QwenWork 已实施上线）

- 由 **QwenWork 独家认领修改全部9个文件**，路径 gaoxiang-app/src/data/lessons/。guide01.ts（248、262、280、342）、guide02.ts（576）、guide04.ts（955）、guide05.ts（1188、1191、1342）、guide06.ts（1417）、guide14.ts（4556）、guide18.ts（6452）、guide20.ts（6797）、guide22.ts（7321）。另认领 public/sw.js 仅递增缓存版本。开工先登记，与其他缓存改动错开。Codex 不并行改这些文件。
- 以[验收日志](logs/2026-12-27_1121_Codex_H02-B验收与正文派单.md)及逐条裁定为准，采用已核页码，保留原有标题、顺序、星级与口诀。不得重复图5-2、改题库或扩改界面。每条交前后差异，未改说明原因。运行 check 和 build，核对生成正文、图表位置和手机排版，确认 Actions 成功并实测线上九章与缓存，日志及明细入仓后标待 Codex 验收。

- 当前状态：**验收通过**（QwenWork 已按 Codex 逐条裁定完成九章 15 处正文实施并释放文件）。代码提交 `2a9fcf6fe05a68112a9c1b3d0968524d0c4b5ad3`，缓存 `v65` → `v66`；`npm run check` 与完整 `npm run build` 通过，Actions run `52052253275` 成功，线上 9 章懒加载 JSON 与 `v66` 已实测。详见[本轮 QwenWork 日志](logs/2026-12-27_1146_QwenWork_H02-C九章正文裁定实施.md)及同名目录下修改前后明细 CSV/JSON。

第一阶段按约定范围收尾，见[15条验收明细](logs/2026-12-27_1245_Codex_正文验收与学习统计分工.md)。继续使用截图，停止转录及 OCR 测速。后续发现具体错漏另行修正。

### P2-K01 第二阶段 P0 · 学习统计与考点关联

**QwenWork 已完成只读核查交付，当前状态：Codex 验收通过。**只读当前课程、题库元数据和闪卡，产物限本轮日志、同名 records 目录及看板与索引。不得转录截图、改 App 或改生产数据。

1. 用脚本检查全部有效作答项与章节、大节的关联，按章统计缺失、重复、越界和无题节。分列原题和作答项，核对 2704/2705，双空 w2799 保留两个作答 ID，英语 25 章 section 0 单列，第21章无题不作错挂。
2. 核对全部闪卡的章号有效性。以第1章、第10章为样本，结合关键词和正文，为两章各选10道题及关联闪卡（不足则全取）判断能否定位单一考点。给出原 ID、章节点位、三级段落、考点标题、依据和结论。多义或证据不足只定位到节或章，禁止强配。无需抄录题面。
3. 交付可复跑脚本、分章汇总、异常与样本明细 CSV/JSON，说明基线与覆盖数。标待 Codex 验收，先不扩展全书语义映射。Codex 复跑、复查异常并抽验样本。

- QwenWork 认领状态：Codex 验收通过（2026-12-27 13:10 交付只读核查：2704 原题/2705 作答项与 120 大节全量核对硬异常 ERROR=0（4 个无题大节：6.1、15.10、21.1、21.2，第 21 章豁免不作错挂；w2799-73 D 与 w2799-74 A 保留；25 章 section=0 共 81 原题/82 作答项单列）；92 张闪卡章号数值 100% 合法、2 张与 subFront 标注不一致需关注；第 1、10 章各 10 题+关联闪卡 15 张已定位（题单点 9/20，闪卡单点 6/15，非单点全部留空三级段落与考点标题不强配，未转录截图、未改 App/生产数据）。明细与可复跑脚本提交 `997c44506b2ec348c51873a6f9aeae9210eebf33`（CI 已通过），[日志](logs/2026-12-27_1303_QwenWork_P2-K01学习统计与考点关联核查.md) 与 `logs/records/2026-12-27_1303_QwenWork_P2-K01学习统计与考点关联核查/` 已随本轮提交；先不扩展全书语义映射，验收更正见下）。
**Codex 下一步**。负责稳定考点 ID 和统一统计口径。将自评、答题表现、闪卡复习分开，未练与无题单列，不用整节正确率推断单一考点掌握。先验证排序变化、重复作答、双空题和空数据，再贯通首页、学习、刷题与我的。P1 依次安排错题复习、每日计划、截图阅读体验。H-04 未决项保持原状。

**P2-K01 验收通过，附六行字段更正**。按[验收日志](logs/2026-12-27_1313_Codex_P2-K01验收.md)的更正表覆盖六张单点卡的“章节点位”。原始交付保留。样本仅作设计依据，停止扩批。

### P2-K02 已完成 · bfb7600，v67 已部署实测

- Codex 负责稳定考点 ID、统一统计及两卡补绑。fc-en-3 已改 [6,8]，fc-en-12 已改 [11,15]，保留原卡 ID，全局各计一次。fc-core-6 保持 [8,19]，fc-base-11 保持 [5] 作为章级复合卡。英语题库25章单列，英语闪卡按主题章筛选。
- 1.5导言2条已开放自评，分母1479。显式固定 ID，重排不得改变身份。题目归章、节或已确认考点，不能定位的不得摊入考点。无题、未答、已答分列，自评与练习表现分开。学过一节只代表开始本章。
- 验收覆盖重排、空数据、重复答题、双空、无题节、跨章去重和两个导言入口。未认领前不修改生产文件，不启动截图转录。

### 第二阶段执行顺序（用户要求增加 QwenWork 开发职责）

QwenWork 主责 K04、K05、K08、K09 的方案细化、编码、自测、部署及缺陷修复，另负责 K03、K10 回归。Codex 主责 K06、K07、跨模块接口、争议裁定和最终验收。以下为派单，双方逐项登记实际认领，不提前占用文件。

- **QwenWork** 按 K03 → K08 → K04 → K05 → K09 → K10 推进。K03 只读限制仅限该轮。提交 K03 待验收后可直接另开 K08，不必等用户再次转发。每单独立提交、记录和交验，无依赖的下一单可继续。遇到阻塞先推进不冲突部分。
- **Codex** 并行推进 K06 → K07。K06 使用独立计划模块，K07 负责首页整合。共用现有 progress、due()、导航参数，避免另存一套进度。涉及接口变化先在看板对齐。K09 等相应界面文件释放，K10 等功能齐备。
- 文件均相对 gaoxiang-app。每次改 App 同时登记本单测试脚本和 public/sw.js，后者仅在发布时短时独占，按最新版本递增。共享文件错峰提交，按第3节同步。每单跑 check、build，验证 Actions 与线上文件。保持 H-04 待决策项，保留截图及纠错记录，不转录、不改判分。

### 当前交接 · 第二阶段已结项

2026-12-27 Codex [独立终验](logs/2026-12-27_1747_Codex_第二阶段终验.md)通过。K09 剩余壳层与触屏复核通过，K10 四条主路径双端通过。v74 修复首页导入取消误报，已实测从 v73 更新与已缓存章节离线刷新。文件均已释放，无需重复认领。实际设备、并发、云端与长时间测试边界见日志。P2-Q01 保持取消。

### P2-K03 独立回归 · 验收通过

先认领，只写本轮日志、同名明细与回归脚本、看板与索引。基于 bfb7600 或更新 main。不得修改 App、复用旧基准覆盖记录或转录截图。
- 核对全部1479个永久 ID 在源码、构建目录、搜索、章节 JSON 中一一对应。对照旧版1477个自评键，独立验证两项导言与36条公式符号说明。临时重排样本验证自评随 ID 保留。
- 验证120节练习计数含四个无题节、英语双空、重复答题、无记录、跨章闪卡去重和开始章节筛选。核查9题6卡的关联与章、节边界，禁止扩展全书映射。优先检查手机及电脑“我的”展开与跳转。
- 交可复跑脚本、逐项预期与实测、失败重现步骤、未测项原因；能独立验证的先完成。标待 Codex 验收。旧 P2-K01 脚本预期已因补绑改变，保留历史基准。

- QwenWork 认领状态：Codex 验收通过（2026-12-27 13:59 交付独立回归：1479 pointId 在源码/catalog/构建章节JSON/搜索/主JS与线上一一对应；旧1477自评键与现 pointId 1477/1477 同键同标题、新增恰为 1.5-1/1.5-2 导言；36 条公式说明全可渲染；源码与浏览器双重逆序重排后自评随 ID 不漂移；120 节含 4 个无题节显示无配套题、双空、重复答题只计一次、跨章闪卡去重与已开始筛选翻页实测全过；9 题 6 卡白名单未扩展且 pointId→标题 15/15 精确匹配；手机与电脑“我的”展开/待复习跳转/证据回跳/导言自评刷新持久化/全局搜索回跳全过。核心 41/41 PASS、本地与线上浏览器共 56 次运行全 PASS。明细提交 `75eb9bba4f335b7f0c21c900514f560512f8b9b6`（CI success），[日志](logs/2026-12-27_1355_QwenWork_P2-K03独立回归.md)，未改 App、未覆盖旧 P2-K01 基准）。
### P2-K04 至 K10 · 全部验收通过（原派单范围归档）

| 编号 | 主责 | 范围与交付验收 |
|---|---|---|
| K04 智能推题 | QwenWork | src/components/QuizView.tsx、src/smartPractice.ts。抽离选题函数，按到期、薄弱、已学小节未答题分配，最多25项。测试零进度、题量不足、全部答过、双空和去重。说明推荐原因，不擅定高频标签，不影响模考。 |
| K05 错题与间隔复习 | QwenWork | src/components/QuizView.tsx、新增错题组件与复习辅助模块。按到期、仍答错、已答对待巩固分组，支持回看对应精讲。复用现有 due 与复习间隔，保留手动移出。验证重答、跨日、空列表、英语无正文和返回路径。 |
| K06 动态每日计划 | Codex | src/data/studyPlan.ts、新增 dailyPlan 模块。保留原计划，综合可用时间、未完成任务、到期量生成当日建议。验证中断续学、超期、无记录与未开放专项。 |
| K07 首页学习流程 | Codex | src/components/TodayView.tsx、StudyTools.tsx、src/App.tsx。统一继续学习、今日任务、复习和薄弱节入口。验证任务完成后刷新、导航及空状态。 |
| K08 截图题阅读与答题 | QwenWork | src/components/LessonPractice.tsx、QuizView.tsx 题图与答题区域。改善长题、宽图、选项、解析布局，保留题图缩放与文字纠错优先。验证章节练习和独立刷题，覆盖普通题、表格、w2799、纠错题、模考交卷前隐藏答案及键盘操作。 |
| K09 多端界面适配 | QwenWork | src/index.css、src/components 下已释放页面，涉及 App.tsx 先交接。逐页修复溢出、遮挡、暗色对比和窄屏操作问题。覆盖五标签、360/390/768/1366px，保留正文排版规则。 |
| K10 全面回归 | QwenWork 执行，Codex 终验 | 仅本轮日志与明细。按新用户、部分学习、跨日复习、备份恢复开展端到端验证。列出步骤、实测、缺陷与未测项。原开发方另轮修复，Codex 独立复核关键路径后结项。 |

### P2-Q01 已取消 · 保留截图题库

2026-12-27 用户决定取消题库文字化。停止转录、样板验收、扩批和接入，后续“继续执行”不重启此任务。保留原图、判分与已有纠错记录。

QwenWork 首批 30 题（31 个作答项）仅归档在 `staging/question-text/`，提交 d297b13，见[样板日志](logs/2026-12-27_1214_QwenWork_P2-Q01首批30题文字化样板.md)。w1828、w1371 疑点保留记录，未据此改动生产题库。

### H-03 【首页 23 周计划失效跳转 · 已完成】
- **现象**（QwenWork 已解析全部 483 个任务块核实）：
  - `studyPlan.ts` 中 `targetTab = 'calc'`（44 块）、`'cases'`（49 块）、`'essay'`（78 块），共 **171 块（35.4%）** 在 `App.tsx` 中全部跳到 `素材 (subjective)` 页，而该页现在只有 8 个论文项目素材文本框，完全无法完成计划里写的“挣值计算/案例分析/论文写作”等任务。
  - `targetTab = 'quiz'` 且有 **4 块** `targetFilter = '计算与运筹学'`，而 `questions.ts` 的 `category()` 与 `QuizView.tsx` 的 `CATEGORIES` 均无此分类，点击后不会进入对应筛选。
  - `studyPlan.ts` 里 `targetTab = 'memory'`、`targetFilter = 'flashcards'`（68 块）跳闪卡页正常；`'matrix'/'domains'/'principles'` 跳学习页矩阵正常；`targetTab = 'chapters'`、`targetFilter` 为纯数字如 `'8'` 可跳对应章第一个未学节（正常）。
  - `TodayView.tsx` 与 `StudyTools.tsx` 还展示“草稿 X 篇”，但页面没有新建论文草稿入口（`essayDrafts` 只在旧版本有草稿时才会显示）。
- **历史原因**：第 44 轮用户明确指示“原有计算、案例、论文专项题全部移除”，Codex 删了专项内容但漏改 `studyPlan.ts` 里的跳转目标。
- **修复选项（需向用户确认或用户选定）**：
  - 方案 A（最稳、不改学习计划结构）：把 `calc`/`cases`/`essay` 计划任务的 `targetTab`/`targetFilter` 映射到现有的相关内容（如计算类指向第 10、11、21 章精讲与公式考点，案例类指向对应章节精讲/考情，论文类指向 `素材` 页项目素材表单或 `学习` 页相关过程），并同步修正任务标题/说明与按钮文案；删掉或改写 4 处 `'计算与运筹学'` 筛选为 `chapter:21` 或对应章节精讲（因第 21 章 0 题，`chapter:21` 刷题为空，应跳 `chapters` 21 章精讲更合适）。
  - 方案 B：给 `studyPlan.ts` 重新生成与当前“正文 + 综合知识题库 + 项目素材”三模块匹配的 23 周任务表（改动较大，需用户同意）。
- **方案 B 定义对齐（重要）**：用户在 2026-12-27 对话中选定的“方案 B”，以对话中的定义为准——“暂时把首页计划里这几类任务显示为‘待补充资料（可先学对应精讲）’，按钮仍指向对应精讲，但明确标注资料筹备中”，**不是**上文早期写进看板的“给 `studyPlan.ts` 整体重编 23 周任务表”。用户已在对话中直接指派 QwenWork 按此方案实施。
- 状态：**已完成（用户选定对话版方案 B，QwenWork 实施上线）**。代码提交 `2258e73e6dc45274c7b3ca56b36f525b97723b94`（缓存 `v64` → `v65`），GitHub Actions run `52046202288` 成功、线上实测已更新；详见[本轮 QwenWork 日志](logs/2026-12-27_1049_QwenWork_首页计划方案B资料筹备标注与精讲映射.md)。后续接入新专项资料时，只需调整 `studyPlan.ts` 的 `normalizePlanBlock` 对应分支即可恢复原专项跳转（原始 `WEEK_BLUEPRINTS` 未删改）。

### H-04 【题库体验与标签口径小项 · 列给用户决策，双方不擅自改】
1. `source` 中带 `"中项"` 的有 **90 题**，`"历年老真题"` 有 **20 题**；`questions.ts` 派生的 `examSession` 会把“中项第一批/第二批”和“高项第 1 批/第 2 批”合并成 `"2024年"`、`"2025年"`，且 `"历年老真题"` 也作为一个考期选项出现在“考期练习”筛选里。“全部真题”按钮统计了这 906 题（含中项和老真题）。是否要拆分“高项真题 / 中项真题 / 历年老真题”并区分上/下半年与批次，请用户定。
2. `questions.ts` 把所有题 `difficulty` 写死为 `'基础'`，导致 `QuizView` 智能推题 `buildSmartList` 里“优先未做的高频真题（`difficulty === '高频真题'`）”分支恒为空。
3. `ChaptersView.tsx` 左侧目录树底部按钮文字为 `{exercises[ch.id]} 本章练习`（如 `1.6 本章练习`），但点击执行的是 `openSummary`（打开课程知识总结 + 蜗牛配套题），并非第四版教材 `1.6` 节的本章练习题。文案容易误导，可改成“章末总结与配套测试”之类准确名称；第四版教材自带的本章练习带 OCR 文字与参考答案，是否引入请用户决定（未得指令前不引入）。
4. 错题答对后不自动移出错题列表（需手动点“移出错题本”），当前属设计现状；是否要改成“连续答对自动移出”待用户提需求。

### H-05 【已明确暂停或不做，避免后续 AI 好心办坏事重提/重做】
- **不做**历年真题原卷真实性考证（用户第 49 轮明确豁免）。
- **不用**兼容旧学习记录迁移包袱（用户尚未正式开始学习，第 49 轮明确；但 `practice.ts` 删题仍沿用保留 `w` 原始编号、不复用的好习惯）。
- **不擅自恢复**计算、案例、论文旧题或旧范文模块（第 44 轮用户拍板清空，等新资料）。
- **题库文字化已取消**。保持截图题库，未经用户重新指示不恢复 P2-Q01。
- **不恢复**“教材 PDF 对照”、“两两对比”、“我的速记”、“一本通/P 页来源标签”、“正文配图点击放大”，不为了字数扩写正文。
- **云同步 Worker**：代码在 `sync/worker.mjs`，需用户自己部署 Cloudflare Worker 并在「我的 → 网页同步」里填 URL 和口令；默认不强制开启，云端同步涉及跨设备密码与 CORS 冲突逻辑，改动 `Sync.tsx` 时先读 `sync/README.md`。

## 6. 变更记录（仅记看板结构变化，日常修改看 `logs/INDEX.md`）
- 2026-12-27（QwenWork）：建立本文件与 `AGENTS.md` 协同规范、`logs/` 日志体系，整理 Codex 51 轮对话中的历史拍板与当前遗留交接项。
