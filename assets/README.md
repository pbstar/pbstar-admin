# 请求与公共类型

主应用和子应用通过 `@Passets` 共用请求方法、类型和[样式变量](css/variables.css)。单个应用的接口和业务类型放在自己的 `src/api`。

## 公共样式

[基础布局](css/base.css) 定义页面容器和列表分页布局。[表单字段](../components/README.md#表单字段)默认由 `PItem` 控制间距。[Element Plus 样式](css/element.css) 统一抽屉和弹窗的标题栏、关闭按钮、主体和页脚。调整公共样式时，在 [variables.css](css/variables.css) 修改对应变量。

| 变量 | 用途 | 默认值 |
| --- | --- | --- |
| `--content-spacing` | 页面内边距、表单字段和单选框、复选框间距 | `20px` |
| `--overlay-width` | 抽屉和弹窗的默认宽度 | `520px` |
| `--table-row-hover` | 表格行悬停背景色 | `#f5f8ff` |

## 请求

主应用和子应用共用基于原生 Fetch 的 [request](request/index.ts)。接口路径以 `/` 开头，请求自动加上 `/api` 前缀和当前登录令牌。以[人员接口](../apps/example/src/api/person.ts)为例。

```ts
import request from "@Passets/request";
import type { PageParams, PageResult } from "@Passets/types/page";
import type { PersonFilters, PersonItem } from "@/api/person";

const getPersonDetail = (id: number) =>
  request.get<PersonItem>("/example/person/getDetail", { params: { id } });

const getPersonList = (data: PersonFilters & PageParams) =>
  request.post<PageResult<PersonItem>>("/example/person/getList", data);
```

GET 的 `params` 支持字符串、数字和布尔值，忽略 `null` 和 `undefined`。POST 的数据按 JSON 发送。页面根据返回的 `code` 处理业务错误，表格查询见[表格和分页](../components/README.md#表格和分页)。

请求超时为 6 秒。轮询类 GET 请求可传 `{ silent: true }` 关闭默认错误提示。HTTP 401 仍由[会话模块](request/session.ts)统一处理，旧会话的响应不会登出新账号。

## 公共类型

| 导入路径 | 可用内容 |
| --- | --- |
| [@Passets/types/page](types/page.ts) | `PageQuery` 接收[页面参数](../apps/README.md#跳转与传参)，`PageParams` 和 `PageResult<T>` 描述分页请求与结果 |
| [@Passets/types/user](types/user.ts) | `UserInfo` 描述[登录用户](../apps/README.md#登录用户与权限) |
