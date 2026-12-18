# PbstarAdmin 独立后端

使用 Node.js 20 及以上版本，只用内置模块。复制这个目录到任意位置，在目录中运行 `node server.js` 或 `npm start`，无需安装依赖。默认监听 `127.0.0.1:8900`，可通过 `HOST`、`PORT` 修改。

**仅供本地演示。** 业务接口允许匿名读写，前端菜单和按钮权限只控制界面展示。请使用演示数据，勿对公网开放。

## 数据与迁移

- 首次启动从 [seed.json](seed.json) 创建 `db.json`。演示账号为 `admin`、`common`、`user`，初始密码均为 `123456`。
- 迁移时先停服，连同未纳入 Git 的 `db.json` 一起复制。要恢复初始数据，先把该文件移出目录备份，再启动服务。
- [db.js](db.js) 每次请求读取 JSON，写入时通过临时文件替换原文件。仅适合小规模数据，一个数据文件只运行一个服务进程。
- [auth.js](auth.js) 使用加盐的 scrypt 密码哈希。令牌在内存中保留 12 小时，退出、修改个人资料或服务重启后需重新登录。

## 接口与替换

[server.js](server.js) 处理 HTTP 请求和响应。[routes.js](routes.js) 用 `get`、`post` 注册路径。业务代码按用户、角色、权限、通知和示例人员分放在 [api/](api/) 下。

1. `POST /main/login` 接收 `username`、`password`。恢复会话、退出、修改个人资料和「我的通知」通过请求头 `token` 识别用户，值取自登录返回的 `data.token`。
2. GET 使用查询参数，POST 使用 JSON。返回体为 `{ code, msg, data }`，成功码为 `200`，分页数据为 `{ list, total }`。需要识别用户的接口在会话失效时返回 HTTP 401。
3. 前端代理会去掉 `/api`。例如浏览器请求 `/api/main/login`，后端收到 `/main/login`。替换服务时保留接口约定，开发环境修改 `PUBLIC_API_BASE_URL`，生产环境修改网关转发地址。
