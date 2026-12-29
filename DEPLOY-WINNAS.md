# Windows NAS 账号和学习同步部署

使用 Node.js 24.14 或同系列新版、内置 SQLite 与 HTTPS。数据库、密钥、证书、配置和备份都放在静态目录及发布目录之外。只向可信家庭成员提供服务。GitHub Pages 仍是独立静态站，不访问 NAS 接口。只有 server/start.mjs 返回的首页启用账号。无需修改前端源码、添加第三方认证或安装数据库服务。

## 1. 在新目录准备发布

按交接消息给出的完整提交号下载 GitHub ZIP，验证提交及来源，解压到**新的版本目录**。不要覆盖现网文件，也不要把旧版 Sync.tsx 或 sw.js 套回去。以下 PowerShell 路径均为示例。每条外部命令都要检查退出码，异常时停止。使用与生产不同的目录、端口、测试账号和数据库先演练。

```powershell
$NodeHome = 'C:\Tools\node'
$App = 'C:\Releases\candidate\gaoxiang-app'
$Config = 'C:\StudySecrets\nas.env'
$Node = Join-Path $NodeHome 'node.exe'
$Npm = Join-Path $NodeHome 'npm.cmd'
$Admin = Join-Path $App 'server\admin.mjs'
$Start = Join-Path $App 'server\start.mjs'
$env:Path = "$NodeHome;$env:Path"
Set-Location -LiteralPath $App
& $Node --version
& $Npm ci --ignore-scripts --no-audit --no-fund
& $Npm run check
& $Npm run build
& $Node server/test.mjs
```

默认构建到本版本的 dist。也可指定新的空输出目录，并让 GX_DIST 指向它。构建前置会再次检查。测试只用系统临时目录和合成数据。前端构建需要开发依赖，后端运行只需 Node 和 server 目录。

## 2. HTTPS 和权限

在仓库外根据 server/.env.example 建立配置，路径用带引号的绝对路径和正斜杠，Windows 任务使用绝对路径，配置采用 UTF-8。任务身份只读程序、配置、TLS 证书私钥、备份密钥，读写数据目录。仅备份任务需要写独立备份盘。限制 ACL，避免其他用户读取配置、临时快照、日志和数据库。不要上传配置或输出密钥。

- GX_DATA 下使用 study.sqlite。新库先建空目录。旧库先按下一节停止写入和备份。
- GX_ORIGIN 为浏览器实际 HTTPS 源，包括非默认端口，无路径、尾斜线。站点挂载在根路径。GX_HOST、GX_PORT 为原回源接口，沿用原站点，无额外管理端口。GX_CERT 和 GX_KEY 指向后端 PEM 证书与私钥。
- 有代理时 GX_PROXIES 只列实际直连代理的 IP，逗号分隔。防火墙只允许代理连接回源。代理须限制 Host、覆盖客户端传来的 X-Forwarded-For 为真实 IP、X-Forwarded-Host 为带端口的公开主机、X-Forwarded-Proto 为 https，透传 Origin、Cookie、Set-Cookie、X-GX-Client、X-GX-User 和请求体。关闭 /api/ 缓存与跨域，限制请求大小，启用代理限速。建议为回源安装可信证书并验证。直连 TLS 时 GX_PROXIES 留空，Host 必须与 GX_ORIGIN 匹配。
- GX_REGISTRATION 默认 closed，只有 invite 开启一次性邀请注册。GX_SESSION_DAYS 默认 30，最大 90。使用专用域名，Cookie 不按端口隔离。先确认本机时间准确。
- GX_BACKUPS 和 GX_BACKUP_KEY 指向备份目录和独立 32 字节二进制密钥文件，均不能位于静态目录。新备份格式独立于历史加密脚本。旧脚本与旧密钥必须留存以读取历史文件。

## 3. 停写、备份、迁移

先让所有浏览器完成旧版同步，逐设备导出 JSON。维护期间阻止公网写入，停旧服务与旧备份计划，保留任务 XML、源码、产物、配置和原密钥。验证旧流程的最后一份备份可恢复，并保留停机冷副本，含 SQLite 相关附属文件。先用副本验证以下流程，再切正式库。不要在生产库运行测试。

```powershell
# 仅新备份格式首次初始化，禁止覆盖旧密钥
& $Node "--env-file=$Config" $Admin keygen
# 已有旧库时，在迁移前先做一次整库备份
& $Node "--env-file=$Config" $Admin backup
& $Node "--env-file=$Config" $Admin migrate
& $Node "--env-file=$Config" $Admin verify
# 用私有终端创建账号，替换 studyowner，终端会显示一次临时密码
& $Node "--env-file=$Config" $Admin create studyowner
# 仅有旧 history 且主人已经确认时，首次登录前执行
& $Node "--env-file=$Config" $Admin import-legacy studyowner --confirm-owner
& $Node "--env-file=$Config" $Admin verify
& $Node "--env-file=$Config" $Admin backup
```

空库跳过首次 backup 和 import-legacy。keygen 后立即做异机密钥备份，验证可读。migrate 会先创建明文 pre-v1 快照并校验，需限制访问，维护结束后移到安全位置。迁移可重跑，保留原 history。import-legacy 只复制最新一条有效版本 2 快照至指定空账号，旧版号记在 gx_legacy，重复指定相同主人不会重复导入。记录异常、归属不明或目标非空时停止，不覆盖。不要把旧记录分配给首个注册者。核对迁移前后原 history 行数、最大版本、最新 data 和目标账号记录，验证章节与答题数。

## 4. 服务切换与账号

```powershell
& $Node "--env-file=$Config" $Start
# 另开终端，替换为正式源，从经过代理的入口验证
Invoke-RestMethod 'https://study.example.org/api/health'
curl.exe -i 'https://study.example.org/api/progress'
# 只有开启邀请注册时才需要，私下传递，24 小时有效
& $Node "--env-file=$Config" $Admin invite
```

正式计划任务用原专用低权限身份，将可执行程序设为 node.exe 的完整路径，参数为 `--env-file="配置绝对路径" "start.mjs绝对路径"`，启动目录为版本目录。设置开机启动和失败重启，不允许并行实例。替换旧 NAS 服务，不同时运行两个写入者。原本地静态预览服务可保留，仅供回归，不接入账号。停用旧配对码，旧 Bearer 请求必须返回 401。确认 /api/health 为 200、未认证进度为 401、错误来源为 403。检查浏览器首页有 data-nas 标记、/sw.js 为目标版本，静态代理不能绕过新服务直接供应 index.html。

在「我的」登录，首次登录后立即改密。账号为 3–32 位 ASCII 字母、数字或 ._-，密码为 12–128 位。改密会退出其他设备，也可单独撤销其他设备。账号归属由服务端会话判断。为避免共享设备泄露，仅在可信浏览器登录。离线可读本机缓存，远程撤销在联网校验时生效。退出保留按账号隔离的本机缓存，交接设备前先确认同步、导出并清理站点数据。

## 5. 旧浏览器与冲突

旧站点每台设备先导出。关闭旧标签页并重新打开，检查新版缓存。游客使用旧本地数据，登录后使用独立空间。服务端已迁移时先等待自动拉取，不要再把空白备份导入。同源游客数据也可退出账号后导出。跨域必须从旧源导出，再在新源登录并从「我的」导入。手动导入会替换该账号当前本地学习记录，可能同步到其他设备，先分别留存两端副本，明确取舍。只在迁移验证完毕后删除旧 gx-sync-settings 和 gx-sync-base，不要清除整站存储。不会迁移旧令牌。

登录、打开页面、恢复网络、返回前台、前台每 15 秒和写入停稳后约 1.8 秒检查。已缓存内容可离线使用。学习记录和上次确认版本按账号保存，未确认的提交使用相同操作号重试。按共同版本比较集合增删，分别合并不同条目，同题并发累计次数并保守保留错误，同一位置以本机正在读的为先。不会强行跳走当前阅读或考试页面，重入查看最新位置。笔记、草稿等同一字段冲突暂停自动同步，「我的」可下载远端副本，另导出本机，再选整份版本。超过容量或网络异常时先导出再排障。单份同步快照最大 2 MiB，浏览器还需容纳副本与恢复日志。

## 6. 备份、恢复与回退

用新 admin.mjs backup 替代依赖 history 最大版号的备份命令。小时和每日计划均使用独立任务或同一任务的不同触发器，避免重叠。每次全库在线快照，SQLite 检查、gzip、AES-256-GCM、解密逐字节核对，用时间和随机 ID 独立命名。包含账号与会话变更。保留独立物理盘副本，设置磁盘告警和保留周期，定期异机试恢复。备份工具按整库读入内存，库增长后需监控容量。

```powershell
& $Node "--env-file=$Config" $Admin backup
# 单独创建恢复用配置，GX_DATA 必须指向全新空目录，密钥与对应备份一致
$Recovery = 'C:\StudySecrets\restore.env'
& $Node "--env-file=$Recovery" $Admin restore 'D:\StudyBackups\selected.gxbackup'
& $Node "--env-file=$Recovery" $Admin verify
```

恢复会清除会话和未用邀请。旧结构备份只能按旧服务恢复，或先在副本上 migrate 再 verify。故障回滚先冻结访问，停止新任务，备份新库和待传浏览器记录，再恢复**配套**旧库、旧版本产物、原任务和旧备份脚本，检查内网后恢复入口。旧 history 不含新账号的后续更新，禁止直接降级覆盖。恢复旧时点后先备份设备数据，使用新浏览器配置验收，避免新旧基线混写。

上线验收需从独立外网和家庭网络分别验证登录、双端任务、刷题、错题、删除、断网重连、改密、撤销、缓存更新、备份恢复和服务重启。后续版本仍需显式下载指定提交，在新目录构建，备份数据库，按迁移版本升级并切换任务。GitHub 推送不会自动更新 NAS。
