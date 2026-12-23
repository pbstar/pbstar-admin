# 接口联调

## 使用演示后端

在仓库根目录运行 `node backend/server.js`，默认地址为 `http://127.0.0.1:8900`。演示账号见[快速开始](../README.md#快速开始)。

**仅限本地演示。** 部分业务接口允许匿名读写，请使用测试数据，勿对公网开放。

- [接口清单](routes.js)按请求方式和路径列出可用接口。新增接口可参考[人员管理](api/person.js)。
- 首次启动从 [seed.json](seed.json) 创建 `db.json`。恢复初始数据时，先停服并将 `db.json` 移出目录备份，再启动服务。

## 接入自己的后端

设置 `.env.development` 中的 `PUBLIC_API_BASE_URL` 并重启前端。开发代理会去掉 `/api` 前缀，例如浏览器请求 `/api/example/person/getList`，后端收到 `/example/person/getList`。生产网关需配置相同的转发规则。

| 场景 | 接口约定 |
| --- | --- |
| 登录 | `POST /main/login` 接收 `username`、`password`，返回 `data.token` 和[用户字段](../assets/types/user.ts)。后续请求头携带 `token` |
| 刷新后恢复登录 | `POST /main/loginByToken` 从请求头读取 `token`，返回与登录相同的数据 |
| 普通请求 | GET 使用查询参数，POST 使用 JSON。响应为 `{ code, msg, data }`，业务成功码为 `200` |
| 分页 | 请求传 `pageNumber` 和 `pageSize`，返回 `data: { list, total }` |
| 角色选项 | `GET /system/role/getAllList` 返回 `{ id, name, key }` 数组，`key` 对应用户的 `role` |
| 用户管理 | `POST /system/user/getList` 按姓名、账号模糊匹配，按角色标识精确匹配 |
| 用户权限查询 | `POST /system/user/getPermissionList` 需要 `system_userPermission` 权限。姓名模糊匹配，账号精确匹配。按用户分页，返回角色和分组下的菜单、操作权限 |
| 登录失效 | 返回 HTTP 401，前端统一处理 |

业务接口需在服务端校验身份和权限。前端调用示例见[请求与错误处理](../assets/README.md#请求)。
