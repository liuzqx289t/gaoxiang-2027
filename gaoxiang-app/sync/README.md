# 个人网页同步（可选）

GitHub Pages 仅托管前端。单人使用时，在自己的 Cloudflare 账户创建一个 D1 数据库，执行
`CREATE TABLE progress(id INTEGER PRIMARY KEY, rev INTEGER NOT NULL, data TEXT NOT NULL);`。
新建 Worker，部署 worker.mjs，绑定上面的 D1，绑定名 DB。将密码管理器生成的至少 32 位随机字符串设为 Worker 机密 TOKEN。不要把它提交到仓库。

在每台可信设备的网页「我的 → 网页同步」中填写同一个 Worker HTTPS 地址和专用口令。口令保存在该浏览器 localStorage，同一来源下其他页面也可能读到。只在信任该站点全部页面且没有共享设备时启用。数据经 HTTPS 传输，服务端可读，包含笔记、草稿和项目素材。断开连接只清除本机连接配置，云端删除需自行清空 D1 表。更换口令可撤销旧设备权限。

页面打开时定期检测变化。单端修改自动上传，另一端有更新时提示确认导入。双端有修改时暂停，先导出本机备份，再选择要保留的版本。此方案不合并两份草稿。
