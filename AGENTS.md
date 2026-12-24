# 高项通关宝 2027（信息系统项目管理师 · 第4版教材）项目协作规范

本文件会在每次 **Antigravity Remote（云端代理）** 或本地会话启动时自动加载，请所有协作者与 Agent 严格遵循以下架构与用户偏好。

## 1. 全局规则与用户硬性偏好
- **语言**：始终使用中文回复用户。
- **定位**：面向 0 基础、每天学习 2 小时的 2027 年 5 月软考高项考生（第4版教材，三科均 ≥ 45/75 分一次通过）。
- **极简界面（不可破坏）**：保持顶部 4 个核心标签（`今日学习` / `课程精讲` / `刷题与闪卡` / `案例与论文`）的单焦点极简布局，切勿堆砌杂乱卡片或恢复多侧边栏。
- **100% 自给自足**：严禁添加任何 B 站外链、嵌入外部视频播放器或跳转搜索链接。
- **音频方案（不可回退）**：优先使用 `gaoxiang-app/audio-library/` 下预生成的 `zh-CN-XiaoxiaoNeural` 晓晓单人 MP3（0 秒即点即播）；在未携带音频库的轻量云端 Remote 环境中，自动由 `server.mjs` 的 `/api/tts` 兜底实时合成晓晓语音（或按需执行 `npm run gen-audio` 重新生成离线库）。严禁回退为机械的浏览器 `window.speechSynthesis`，也不要改成缓慢的双人播客对谈合成。
- **Remote 压缩包上传模式说明**：如果本项目通过 `gaoxiang-2027-remote.zip` 上传至 `/home/antigravity/upload/`，请先将其解压到当前工作目录（例如 `unzip -o /home/antigravity/upload/gaoxiang-2027-remote.zip -d ~/gaoxiang-2027`），再进入 `gaoxiang-app` 执行安装构建与启动。
- **真题出处诚实原则**：严禁编造假年份标签。2021–2026 年公开真题/考后回忆版如实标注 `source` 和 `examSession`，改编补充题诚实标注 `历年高频真题同源`。

## 2. 项目目录结构
- `gaoxiang-app/`：核心 PWA 应用（React 19 + TypeScript + Vite 6 + Tailwind CSS v4）
  - `server.mjs`：内置 HTTP 服务（默认端口 `process.env.PORT || 4173`，绑定 `0.0.0.0`，支持静态资源、`/audio/*.mp3` HTTP Range 拖动播放、`/api/health` 与 `/api/tts` 兜底，亦兼容 Cloud Run `PORT=8080`）。
  - `audio-library/`：85 节预生成晓晓 Neural 音频（共 ~170 MB，全部纳入仓库以便 Remote 云端环境开箱即播）。
  - `src/data/lessons/part1.ts` ~ `part4.ts`：24 章 85 节零基础精讲微课。
  - `src/data/questions/`：366 道综合知识单选题（含 275 道 2021–2026 历年真题/回忆版 + 91 道高频同源题）。
  - `src/data/calculationsAndCases.ts` + `calculationsAndCasesReal.ts`：15 道计算大题 + 18 道案例分析大题。
  - `src/data/flashcards.ts`：100 张艾宾浩斯 SM-2 闪卡。
  - `src/data/essays.ts`：机考论文工作台、2 套零基础万金油项目背景与 12 篇高频范文骨架。
  - `public/sw.js`：PWA Service Worker（每次重新构建前请递增 `CACHE_NAME` 版本号，如 `v10` → `v11`）。
- `2027高项零基础通关手册.md`：文字版通关路线手册。
- `双击启动学习App.bat`：Windows 本地一键启动脚本。

## 3. 构建、校验与运行命令
- **安装依赖并构建**：`cd gaoxiang-app && npm ci && npm run build`（Windows PowerShell 如遇策略拦截可用 `cmd /c "npm run build"`）
- **启动服务**：`cd gaoxiang-app && node server.mjs`（访问 `http://localhost:4173/`）
- **重生成音频（仅修改课程正文后需要）**：`cd gaoxiang-app && npm run gen-audio`
- **数学与题库规范**：新增或修改任何计算题/运筹学题后，务必用脚本逐题验算所有中间步骤和最终结果，并执行 `npm run build` 确保 `tsc -b && vite build` 零错误。
