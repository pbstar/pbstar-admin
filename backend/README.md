# 后端接入

## 本地演示

在项目根目录运行 `node backend/server.js`，默认监听 `http://127.0.0.1:8900`。登录方式见[快速开始](../README.md#快速开始)。

**部分接口允许匿名读写。请仅在本地使用测试数据，勿对公网开放。**

首次启动会从 [seed.json](seed.json) 创建 `backend/db.json`。如需恢复初始数据，先停止服务，将 `db.json` 移到其他目录备份，再重新启动。

## 接入自己的后端

在根目录的 `.env.development` 设置 `PUBLIC_API_BASE_URL`，然后重启前端。开发代理会去掉 `/api` 前缀，例如浏览器请求 `/api/main/login` 时，后端收到 `/main/login`。生产网关也需配置这条转发规则。

### 登录与权限

| 接口 | 约定 |
| --- | --- |
| `POST /main/login` | 接收 `username` 和 `password`，在 `data` 中返回 `token` 和[用户字段](../assets/types/user.ts) |
| `POST /main/loginByToken` | 刷新页面时从请求头读取 `token`，返回与登录相同的数据 |
| `POST /main/logout` | 使请求头中的 `token` 失效 |

`permissions` 是用英文逗号分隔的菜单和按钮权限标识，`all` 表示全部权限。业务接口需在服务端校验身份和操作权限。登录失效时返回 **HTTP 401**，仅在响应体中写 `code: 401` 无法触发重新登录。

### 业务接口

GET 使用查询参数，POST 使用 JSON。正常响应和表单校验失败都返回 HTTP 200，由前端根据 `code` 判断结果。分页请求传 `pageNumber` 和 `pageSize`，从第 1 页开始。分页响应示例如下。

```json
{ "code": 200, "msg": "操作成功", "data": { "list": [], "total": 0 } }
```

从[接口清单](routes.js)查找请求方式和处理函数。新增接口可对照[人员管理后端](api/person.js)和[前端请求](../apps/example/src/api/person.ts)。
