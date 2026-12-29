# v79 复测说明

在仓库根目录执行，使用本地隔离构建和合成记录。原始交付保留在第 17 轮目录中。下列命令使用 Bash，需安装 Python Playwright、Chromium、Node、playwright-core，设置 CHROMIUM 和 PLAYWRIGHT_CORE_PATH。A 为 f757541 或 5133b05 的 gaoxiang-app 绝对路径，B 为 b491452a 的 gaoxiang-app 绝对路径，两者均需在各自的完整检出下构建，以便检查脚本读取同版本 logs/records。U、V 分别为在 localhost 根路径托管旧、新 dist 的 URL，末尾保留斜线。

```bash
D=$(echo logs/records/2026-12-29_1440_Codex_P3-04C*)
Q=$(echo logs/records/2026-12-29_1203_QwenWork_*)
T=$(mktemp -d)
python "$D/audit79.py" "$Q"
python "$D/prepare.py" "$T"
git -C "$B/.." apply --check "$T/production.patch"
python "$D/extra79.py" "$U" "$V" "$A"
python "$D/entry79.py" "$V"
for w in 390 1366; do WIDTH=$w python "$D/upgrade79.py" "$B/dist" "$A/dist"; done
for s in releaseCheck77 retry77 safety77; do python "$Q/$s.py" "$V"; done
node "$T/slow-due.cjs" --edge "$CHROMIUM" --url "$V" --out "$T/slow"
node "$T/test79.cjs" --base-dist "$B/dist" --new-dist "$A/dist" --out "$T/result.json"
node "$T/perf79.cjs" --base-dist "$B/dist" --new-dist "$A/dist" --out "$T" --build-only new-v79
```

- 去掉最后一行的 --build-only new-v79 可在同一台机器重测旧版。默认只读取原作者的 v77 样本，不能用两台机器的时间差推算版本延迟。repeatSamePage 的热身页只打开首页，其“重复”指同一页中第二次点击，两次操作均在首次进入章节、刷题之后。
- prepare.py 从 Git 提交生成标准补丁，避免交付补丁中三个新增文件的旧侧行数错误。用临时 Git 索引在 b491452a 上应用后执行 git write-tree --prefix=gaoxiang-app/ 应得到 66767fefc1ca4915735fe806e6ba6f15f1010358。脚本同时更新演练版本号、性能标签，并从原脚本生成延迟注入用例。
- online79.py 接受新 dist 路径，通过 curl 核对公开站点的资源，仅适用于线上仍部署 v79 时。输出文件默认在 /tmp/live79.json。browser.json 中 k79 是公网首轮，re79 为仅重跑失败项，delay1800ms 依次对应 390、1366。故障注入仅对隔离上下文生效。
