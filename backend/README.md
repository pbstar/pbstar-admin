# PbstarAdmin 独立后端

需要 Node.js 20+，无需安装依赖。可单独复制此目录，运行 `node server.js` 或 `npm start`。默认监听 `127.0.0.1:8900`，可通过 `HOST`、`PORT` 修改。

**仅供本地演示。** 业务接口允许匿名读写，前端菜单和按钮权限只控制界面展示。请使用演示数据，勿对公网开放。

## 数据与迁移

- 首次启动从 [seed.json](seed.json) 创建 `db.json`。演示账号为 `admin`、`common`、`user`，初始密码均为 `123456`。
- 迁移时先停服，连同未纳入 Git 的 `db.json` 一起复制。要恢复初始数据，先把该文件移出目录备份，再启动服务。
- [db.js](db.js) 每次请求读取 JSON，写入时通过临时文件替换原文件。仅适合小规模数据，一个数据文件只运行一个服务进程。
- [auth.js](auth.js) 使用加盐的 scrypt 密码哈希。令牌在内存中保留 12 小时，退出、修改个人资料或服务重启后需重新登录。

## 接口与替换

[server.js](server.js) 处理 HTTP 请求和响应。[routes.js](routes.js) 用 `get`、`post` 注册路径。业务接口位于 [api/](api/)。

1. `POST /main/login` 接收 `username`、`password`。恢复会话、退出、修改个人资料和「我的通知」通过请求头 `token` 识别用户，值取自登录返回的 `data.token`。
2. GET 使用查询参数，POST 使用 JSON。返回体为 `{ code, msg, data }`，成功码为 `200`，分页数据为 `{ list, total }`。需要识别用户的接口在会话失效时返回 HTTP 401。
3. 代理会去掉 `/api` 前缀。替换后端时保留接口约定，修改开发代理或生产网关的转发地址。
4. [角色选项](api/role.js)接口 `GET /system/role/getAllList` 返回的 `data` 是 `{ id, name, key }` 数组。`key` 与角色详情中的标识一致，对应用户的 `role` 字段。
