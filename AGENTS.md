# 高项通关宝 2027 — 项目协作规范（Codex / QwenWork / 所有 Agent 必读）

> 本文件会在每次 Codex、QwenWork、Antigravity 等会话启动时自动加载。**2026-12-27 已按线上真实代码与用户 51 轮 Codex 对话记录全面修订**；此前的旧版描述（4 标签导航、85 节微课、366 道文字题、晓晓语音优先不可回退等）已作废，一律以本文件与 `COLLABORATION.md` 为准。
> 详细分工与交接看板见 `COLLABORATION.md`；历史拍板原因与资料口径见 `logs/records/用户历史决策与资料口径备忘.md`；每轮修改日志索引见 `logs/INDEX.md`。

## 1. 项目定位与用户当前状态
- **语言**：始终使用中文与用户交流。
- **考试目标**：面向 2027 年 5 月软考高级《信息系统项目管理师》（第 4 版教材）考生；零基础起步，目标每天学习约 2 小时，三科均 ≥ 45/75 一次通过。
- **用户使用方式**：主要通过网页访问线上地址 `https://liuzqx289t.github.io/gaoxiang-2027/` 在浏览器（含电脑/手机）使用与检查效果，不走本地客户端安装。
- **用户明确豁免的两件事**（2026-12-27 对话第 49 轮拍板）：
  1. 用户**尚未正式开始学习**，修改/删题/调整字段时**不用顾虑兼容旧学习记录**；
  2. **不需要做“历年真题原卷真实性”考证**，只需保证题目本身、答案、解析与《第四版教程》一致、严谨、可判分。
- **公开仓库提醒**：仓库 `liuzqx289t/gaoxiang-2027` 为 **public**。严禁把整本教材 PDF、任何个人密钥/Token、私人账号信息写入仓库或日志。

## 2. 三份核心资料与优先级
| 资料 | 在项目中的角色 | 版式与页码偏移 | 已知注意点 |
|---|---|---|---|
| 《综合一本通》2026 年 5 月版（蜗牛老师，330 页 PDF） | **正文唯一底稿**：考点顺序、考点数量、讲解逻辑、星级、口诀、考情组织 | 纯图片扫描（无文字层），需按页渲染看图；**PDF 页 = 书内印刷页 + 12**（印刷页 1 = PDF p13） | 第 21 章仅 1 页考情/学习建议（计算讲解在配套《案例一本通》中，不在此文件）；`1.3.1`、`1.4.4` 等标“无重要考点”，第 21 章与 `24.2` 等未展开处在 App 用第四版补齐并标 `supplement: true`；附录 1–9 在 PDF p287–330 |
| 《信息系统项目管理师教程 第四版》（清华，刘明亮/宋跃武，750 页 PDF） | **最终知识裁判与补漏依据**：定义、分类、ITTO、公式、适用条件、法条口径纠错 | 带 OCR 文字层（有少量 OCR 错字如“数字李生”“用千”），**PDF 页 = 书内印刷页 + 15**；`src/data/pages.ts` 存有官方印刷页码映射（542 小节，另有 `exercises` 章末练习节号） | 保留影响判定的限定条件；现行法律法规如教材仅概述可核对官方现行文本，注明适用时点，不把旧法当现行规定 |
| 《分章节练习题 2026 年有解析版》（蜗牛老师，801 页 PDF） | **综合知识题库唯一来源** | 纯图片扫描，有目录书签；题头为 `试题 X-【来源】`，选项下方紧挨 `【答案】` 与 `【蜗牛解析】` | **全书没有第 21 章**（书签从第 20 章直接跳到第 22 章），末尾另有 **第 25 章 英语**；`6.1`、`15.10` 小节无单独设题 |

**取舍原则**：正文编排与讲解顺序完全以《一本通》为底稿；与《第四版教程》有分歧、缺少限定条件或存在知识错误时，一律按第四版纠正；保留《一本通》的口诀与星级，但口诀若引起错误联想须修正。
已知《一本通》易错口径（已在多轮核实，改相关段落时复查）：规划沟通管理应按需在项目期间定期开展（不能写成只开展一次）；规划风险管理在重大阶段变更/范围显著变化时可能重做；一本通附录 5 把 13+8 合计误写成 20（应为 21）；事业环境因素对项目可能是影响有利/不利/中性（不能只写成“限制作用”）；TCPI 须同时保留 `(BAC−EV)/(BAC−AC)` 与 `(BAC−EV)/(EAC−AC)` 两种公式；大数据特征按教材为 4V；团队发展第四阶段按第四版称“发挥阶段”（真题回忆选项里的“成熟阶段”可在解析中说明对应关系）。

## 3. 正文与界面不可违反的硬规则（用户逐轮拍板）
1. **三板块极简结构**：每个小节固定为 `本节核心` → `正文精讲` → `本节习题`；保留**星级、考频/考情、口诀、学习建议**。九大专项归纳统一放 `ReviewHub.tsx`「专项复习」入口，不塞进小节正文增加阅读步骤。
2. **正文底稿唯一**：严格按《一本通》原页考点逐条编排（当前规模：24 章、120 节、408 个三级段落、1477 个考点条目）。**不再混入 AI 自写的大段过渡散文、重复解释或冗余案例；已取消一切字数硬指标（早期 25–30 万字目标已作废）**。未经用户明确要求，不得再整体推翻重写正文体系。
3. **页面绝对禁显项**（用户第 12、26、28、30、31 轮明确要求）：
   - 不显示任何“一本通”来源字样（如“一本通标注 · 高项 2023 年下”“一本通★★了解”“P15”等）；`check-guides.mjs` 也强制正文不得含“一本通”字样。
   - 不显示教材页码（如“教材第 14 页”“P14”）。“教材页码”“一本通页码”只作为后台数据字段与核对清单依据。
   - **教材原图自带图号图题**（如“图 1-4 智能制造能力成熟度模型”），图片上方/下方不得再重复添加图题或“教材第 X 页”标注（`BookFigures.tsx` 保持纯 `<img>` 不加可见 `<figcaption>`）。
   - **正文配图不加“点击放大查看”文字提示，不加放大按钮或弹窗**，保持静态展示（注意区分：题库截图组件 `LessonPractice.tsx` 的点击缩放是题库现状，未获用户指令不要顺手改动）。
   - 不恢复“我的速记”入口（保留本地已有存储数据不删）。
   - 不做“两两对比”下拉切换器；同一组概念尽量一张完整表同时展示。
   - 教材已有清晰原图/原表的，不再绘制同内容自制示意图或重复解读；仅对教材图表未覆盖的易混概念保留精选对照表（`ConceptTable.tsx` 的 `supplements` 白名单）。
4. **排版与公式**：正文自然段首行缩进两字（`indent-[2em]`，标题、表格、公式、口诀、配图不缩进）；公式居中展示并给出符号含义（`src/data/formulaTerms.ts`）、单位、适用条件与代入算例（`note` 字段）。
5. **精简外观与自给自足**：白底深字、标题蓝色、重点加粗的教材式阅读风格，减少花哨卡片；**严禁添加 B 站外链、嵌入外部视频播放器或跳转搜索链接**；不恢复“教材 PDF 对照”功能（第 9 轮已按用户要求删除）。

## 4. 题库规则与修改规程
- **数据链路**：`src/data/practice.ts` 的 `rows`（当前 2704 行）→ `src/data/questions.ts` 展开为 `QUIZ_QUESTIONS`（当前 2705 个作答项）。行格式：`[image, chapterId, section, no, source, letters, keywords]`。
- **配套图片**：`public/practice/` 下共 5408 个 WebP，每题两张：`wN.webp`（题干+选项，已裁掉原书 `试题 X-【来源】` 题头行）、`wNa.webp`（解析截图，已在 v53 批量清除浅色水印底纹、删除`【蜗牛解析】：P2`前缀与正文 P 页码、裁掉推广二维码）。**不要擅自重跑清洗覆盖原图文字与公式**；确需更换图片时须保持同等清晰度标准，并递增 `LessonPractice.tsx` 中的 `?v=` 版本号。
- **编号与删题**：原题号 `w1`~`w2805` 累计删除 **101 道**争议/多解/缺项/重复/条件不足题，编号登记在 `scripts/check-bank.mjs` 的 `excluded` 数组中，**永不复用旧编号**（避免与用户本地作答记录串号）。
- **来源展示规则**（第 44 轮拍板）：
  - 蜗牛自编题、教材章节题、改编/模拟题：`source = ""`，界面**不显示来源**；
  - 原书明确标注为真题的：`source` 如实保留原资料年份/批次标签（如 `"2025年高项第2批真题"`、`"2016年下半年高项真题"`、`"2024年中项第一批真题"`、`"历年老真题"`），统一以 `"真题"` 结尾；`examSession` 由 `questions.ts` 从 `source` 派生。
- **答案与解析**：
  - 答案字母存于 `letters`；`w2799` 是英语双空题（`'DA'`），在 `questions.ts` 拆成 `w2799-73`（答案 D）与 `w2799-74`（答案 A）两个作答项，`blank` 写死 `73 + index`（目前全书仅此一道双空题，新增双空题须先改造此处）。
  - 解析展示：`LessonPractice.tsx` 的 `QuestionImage` 在 `solution` 模式下**优先渲染 `src/data/reviewedAnswers.ts` 的 `answerNotes[q.id]`（当前 95 条人工复核文字解析，用于纠正原书解析错误或选项讲反等问题）**；没有对应 note 时才显示 `wNa.webp` 原图。
  - 因此：**修正某题解析的首选方式是写/改 `answerNotes`，而不是改图片**（键用完整作答项 `id`，双空题为 `w2799-73` / `w2799-74`）。答案字母本身错误时才同步改 `practice.ts` 的 `letters` 并复算验证。
- **删题五步流程**（每次删题必做完整，缺一会导致构建失败或残留脏数据）：
  1. 从 `src/data/practice.ts` 删除该行；
  2. 从 `public/practice/` 删除对应的 `wN.webp` 和 `wNa.webp` 两个文件；
  3. 把数字编号加入 `scripts/check-bank.mjs` 的 `excluded` 数组，并同步更新文件顶部的题量/作答项/总数断言（当前为 `2705`、`2704`、`2705`、`2805`，以及 `w2768`/`w2799` 特判若受影响）；
  4. 清理 `reviewedAnswers.ts` 中属于被删题目的条目；
  5. 运行 `npm run check` 与 `npm run build` 确认通过。
  本地学习记录过滤由 `useStudyProgress.ts` 的 `currentBank`（按 `live` 题 ID 集合过滤）自动完成。
- **题量与挂节**：第 1–20、22–24 章题目 `section` 与课程 `sectionNo`（大节号 `1..N`）一一对应（`ChaptersView` 按 `q.chapterId` 与 `q.section === activeLesson.sectionNo` 筛“本节习题”）；第 21 章 0 题；`chapterId = 25` 为专业英语（`section = 0`，81 题 82 作答项），归入“专业英语”分类，不挂到具体大节。

## 5. 当前代码真实架构（以此为准）
- **技术栈**：React 19 + TypeScript + Vite 6 + Tailwind CSS v4，PWA（`public/sw.js`）。
- **顶层导航（`src/App.tsx`）现为 5 个标签**（`MAIN_NAV`：`today/learn/practice/subjective/mine`；底部手机栏为 `grid-cols-5`）：
  - `首页 (today)`：`StudyTools.tsx` 的 `Start`（全局搜索、继续学习、到期复习、错题入口）+ `TodayView.tsx`（23 周 `studyPlan.ts` 每日三步任务、25 分钟番茄钟、考试倒计时、今日时长、备份恢复）。
  - `学习 (learn)`：子标签 `chapters` → `ChaptersView.tsx`（24 章精讲）与 `memory-core` → `MemoryView.tsx`（49 过程矩阵、八大绩效域、12 原则）。`ChaptersView` 内可打开 `ReviewHub.tsx` 九大专项复习弹窗。
  - `刷题 (practice)`：子标签 `quiz` → `QuizView.tsx`（智能推题 25、考期练习、按章节、按板块、每日随机 20、75 题全真模考、错题本、收藏夹，支持键盘快捷键）与 `flashcards` → `MemoryView`（高频闪卡，SM-2 间隔复习，默认仅已学章节）。
  - `素材 (subjective)`：目前仅渲染 `StudyTools.tsx` 的 `Project`（8 个“论文项目素材”文本框，存 `localStorage['gx-project']`）+ `progress.essayDrafts` 的只读 `<details>` 列表。**旧计算题、案例分析、论文范文/工作台数据文件已在第 44 轮按用户要求删除**；`App.tsx` 中 `calc`/`cases`/`essay` 三个 `AppTab` 仍兼容映射到 `subjective`。`studyPlan.ts` 中遗留的 `calc/cases/essay`（共 171 块）与 `quiz` 的 `'计算与运筹学'`（4 块）跳转目前落不到对应内容，是已登记的待修项（见 `COLLABORATION.md`），修复方案需先征求用户意见或按看板任务执行。
  - `我的 (mine)`：`StudyTools.tsx` 的 `Profile`（正文考点自评汇总、学习数字、章节收藏、`Sync` 网页同步、备份与换机恢复）。
- **正文数据文件与构建期拆包**：
  - `src/data/lessons/guide01.ts`~`guide24.ts`：存储 `GuidePoint[]`（键为第四版三级小节号如 `'1.1.1'`）。`GuidePoint` 字段：`title`、`text`（`【】` 内文字加粗）、`guide`/`end`（**一本通印刷页码**，`end` 为跨页结束页，可空）、`book`（**第四版印刷页码字符串**）、`rows`（下级条目/对照表行 `[label, detail, exam?]`）、`group`、`exam`（如 `'高项 2025 年'`）、`stars`、`memory`（口诀）、`formula`、`note`（算例/条件说明）、`supplement`（一本通未展开，按教材补充）、`audit`（后台审查说明，不在页面显示）。
  - `part1.ts`~`part4.ts`：把 `guideXX` 组装成 24 章 120 节 `ChapterLessonSection`（使用 `guideSection` 生成带 `points`、`body`、`bullets` 的段落；第 1 章用 `guide01` 的 `guideParagraph`）。`learningGoal`、`table`、`storyCase` 等字段挂在节级，但 `ChaptersView` 当前主视图渲染 `learningGoal`、`paragraphs`（`points`/`GuidePoints` + `BookFigures` + `ConceptTable`）及章末 `summary/mnemonic/pitfalls/keyPoints`。
  - `src/data/lessons/index.ts`：汇总 `part1..4`，并把所有 `miniQuizzes` 置为 `[]`（旧随堂小测已停用，`TOTAL_LESSON_QUIZ_COUNT` 为 0）。
  - **懒加载生成机制**：`scripts/course.mjs`（`prebuild`/`predev` 自动运行）把每章完整正文写成 `public/generated-course/<chapter>-<sha256前16位>.json`（`ChaptersView` 用 `src/course.ts` 的 `loadCourse(id)` 按需 fetch），并生成搜索正文索引 JSON；同时生成精简骨架到 `src/catalog.ts`（`points` 只保留 `{title}`，保留 `bullets` 供 `ReviewHub` 使用）。`src/catalog.ts` 和 `public/generated-course/` 均已 gitignore，**禁止手改 `src/catalog.ts`，本地跑 TS/开发前先执行 `node scripts/course.mjs`**。
- **其它数据文件**：
  - `chapters.ts`（24 章总结、口诀、易错、keyPoints、analogy）、`sectionImportance.ts`（120 节星级与学习建议；注释说明为学习建议非官方命题频率）、`reviewStars.ts`/`reviewTopics.ts`/`reviewTools.ts`（408 三级段落星级优先级 `guidePriority`、专项复习表与 133 工具、24 章考情与学法 `studyFocus`）。
  - `bookFigures.ts`：342 个图表锚点条目、共 **382 张** `public/textbook/` WebP（从第四版教材原页裁出的编号图、编号表、续表及无编号练习表，文件名前缀如 `3-0.webp` 对应第四版印刷页码 3；`check-guides.mjs` 校验 382 个文件与目录严格一一对应）。
  - `comparisons.ts` + `ConceptTable.tsx`（44 个位置白名单对应的精选对照表）、`formulaTerms.ts`（**36 条**公式/算式符号释义，`check-guides.mjs` 强制所有含公式/四则符号的考点都配有解释且键集合完全一致）、`chapterFormulas.ts`、`ChapterDiagram.tsx`（章末结构图）。
  - `processesAndDomains.ts`（49 过程、口诀、8 绩效域、12 原则）、`flashcards.ts`（闪卡）、`studyPlan.ts`（23 周 161 天计划，默认 `startDate: 2026-12-09`、`examDate: 2027-05-22`）。
  - `study.ts` + `hooks/useStudyProgress.ts`：进度存 `localStorage['gaoxiang_2027_progress_v1']`，自评 `gx-mastery`、书签 `gx-bookmarks`、素材 `gx-project`、收藏/路径等含在 `snapshot`/`validate` 的 `extras` 里（version=2，导入前保留 `_previous` 快照）。答题连续答对 streak 决定下次复习间隔 `[1,1,3,7,14,30]` 天；错题答对后仍留在 `wrongQuestionIds`，需手动移出（当前设计）。闪卡 SRS 在 `setFlashcardStatus`。
  - `components/Sync.tsx` + `sync/worker.mjs`：可选的个人 Cloudflare Worker 云同步（用户自填 `https://…workers.dev` 地址和 ≥32 位口令，默认关闭、未配置时纯本地）。
- **音频现状说明（历史遗留，勿被旧记忆误导）**：`package.json` 仍有 `msedge-tts` 与 `gen-audio` 脚本，`server.mjs` 仍有 `/api/tts` 逻辑，但**当前前端没有任何音频播放组件，仓库中也没有 `audio-library/` 目录**，而 GitHub Pages 是纯静态托管不会运行 `server.mjs`。未经用户明确要求，不要擅自恢复前端语音播放或删除上述脚本/服务端文件。

## 6. 构建、校验、缓存与上线纪律
- **部署链路**：推送到 `main` → GitHub Actions `.github/workflows/deploy-pages.yml`（ubuntu-latest，Node 22，`working-directory: gaoxiang-app`）→ `npm ci` → `npm run build` → 上传 `gaoxiang-app/dist` → `actions/deploy-pages`。`concurrency` 设为 `cancel-in-progress: false`，多次 push 会排队依次构建，请尽量减少无意义碎提交。
- **本地构建与校验命令**（在 `gaoxiang-app/` 下执行）：
  - `npm run check` = `check-guide01.mjs` + `check-guides.mjs` + `check-bank.mjs`；
  - `npm run build`：先执行 `prebuild`（`npm run check` + `node scripts/course.mjs`），再执行 `tsc -b && vite build`；
  - 数学与计算规范：新增或修改计算/运筹学题、算例后，**必须用脚本独立验算所有中间步骤与最终结果**。
- **缓存纪律**：任何修改课程正文、题库数据、前端代码或静态资源的轮次，提交前**必须递增 `public/sw.js` 中的 `CACHE_NAME`**（当前为 `'gaoxiang-2027-v63'`，下一轮改为 `v64` 或按最新仓库值 +1）。仅修改仓库根目录 Markdown 日志/规范且不触碰 `gaoxiang-app/` 时可不递增 `CACHE_NAME`。
- **上线验证纪律**：push 到 `main` 不等于已上线！必须：
  1. 确认 GitHub Actions `Deploy Gaoxiang 2027 to GitHub Pages` 本次 run 全部成功（若失败，立即修复后再推，不能留着线上不部署）；
  2. 抓取线上 `https://liuzqx289t.github.io/gaoxiang-2027/` 首页、`sw.js` 版本、关键 JS/JSON/图片资源，确认与本次构建一致；
  3. 完成后才向用户汇报“已上线，请刷新检查（如见旧版按 Ctrl+F5）”。

## 7. Codex × QwenWork 分工协作与逐轮日志（强制规则）
> 用户要求：“以后你们俩个分工完善这个项目，而且每一轮修改，都要各自写好日志。”

### 7.1 分工与认领
- 用户于 2026-12-27 指定 Codex 主导项目，负责整体方案、架构、优先级、拆分任务、验收及向用户汇报。QwenWork 主责批量校对、逐项核验和其他高上下文消耗工作。具体任务及验收标准见看板。用户直接指派优先，已有待用户决策事项不变。
- 具体分工矩阵与当前任务看板见 **`COLLABORATION.md`**。用户临时指派给谁的活优先按用户指派执行，不受默认分工限制。
- **开工前必读**：先获取最新 `main`（不要用过期缓存），读取 `AGENTS.md`、`COLLABORATION.md` 和 `logs/INDEX.md` 最近至少 5 条记录，确认另一方没有正在改同一模块。
- **先认领再动手**：在 `COLLABORATION.md` 的「当前认领」表中写明任务、认领方（`Codex` 或 `QwenWork`）、预计修改的文件范围、开始时间；完成后改为「已完成」并附结果 commit 与日志链接。**同一时间段同一批文件只由一方主改**；另一方对对方改动的复核以“提审查意见或单独开复审轮次”的方式进行，不抢改正在认领的文件。
- **提交防冲突**：只基于最新 `main` 提交；**绝对禁止 `git push --force` / 强制覆盖 `main`**。发现远端 `main` 已被对方推进时，先拉取合并最新 `main`、解决冲突并重新运行 `npm run check && npm run build` 后再推。一轮完整修改尽量合并为一次清晰提交。

### 7.2 逐轮日志硬要求
- **凡修改代码、正文、题库、图片、配置或完成一轮实质性内容核验的，执行者本人必须在本轮写一份独立日志**。不允许双方共写同一个日志文件。
- **日志路径与命名**：`logs/YYYY-MM-DD_HHmm_<作者>_<简短主题>.md`
  - 时间使用北京时间（UTC+8），精确到分钟；作者固定写 `Codex` 或 `QwenWork`；主题用简短中文或英文标识（不带斜杠等特殊字符）。
  - 同一分钟同一作者多轮时可在时间后加序号区分。
- **日志必须包含的 7 个部分**（模板见 `logs/README.md`）：
  1. 任务来源（用户原话/交办目标、对应看板编号）
  2. 基线与版本（开工前 `main` SHA、结果 commit SHA、修改文件清单）
  3. 具体改动（改了哪些考点/题号 `w` 编号/组件/脚本，删了哪些题，修改前后要点；删题列出全部编号）
  4. 依据与验证（对照第四版/一本通具体页码、外部依据、计算复算结果、`npm run check` 与 `npm run build` 是否通过、测试方式）
  5. 缓存与上线（修改后的 `CACHE_NAME` 及图片 `?v=`、GitHub Actions run 结果、线上实测结论与时间）
  6. 遗留问题与交接（未完成项、需要另一方接手或注意的事项、给用户的待确认问题）
  7. 核对明细附件位置（本轮产生的 CSV/JSON 清单路径）
- **核对明细随日志入仓**：核对过程中生成的逐题/逐条 CSV、JSON 明细统一放入 `logs/records/<日志文件同名前缀>/` 并**随本轮一起提交进 Git 仓库**。严禁只放在 Codex 云端临时 `/workspace` 里发 `sandbox:/workspace/...` 下载链接——容器重启后文件丢失，另一方也无法读取。
- **同步索引与看板**：每篇新日志在 `logs/INDEX.md` 表格中追加一行（日期时间、作者、主题链接、commit、一句话摘要/交接）；更新 `logs/INDEX.md` 与 `COLLABORATION.md` 前先拉最新版本，若与另一方并发修改冲突则合并保留双方新增行，绝不丢弃对方条目。
- **纯问答轮次**：只读代码/查资料回答用户、未改动仓库的纯咨询轮次可不写修改日志；但若用户拍板了新偏好或新规则，应记入 `COLLABORATION.md` 或备忘文档（同样遵循先拉最新再提交）。
