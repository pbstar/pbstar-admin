# 共享请求和样式 assets

主应用和子应用都用 `@Passets` 引用公共请求配置和样式。业务接口和类型放在各应用的 `src/api`。

## 从业务接口到网络请求

[通知接口](../apps/system/src/api/notice.ts) 调用 [request](request/index.ts)。请求层自动加 `/api` 前缀并传入当前 token。下面的 `NoticeItem` 在同一文件中声明。

```ts
import request from "@Passets/request";

export const getNoticeDetail = (data: { id: number }) =>
  request.get<NoticeItem>("/system/notice/getDetail", { params: data });
```

- GET 的查询参数放在 `params`，POST 的第二个参数直接传请求体。返回值是 `{ code, msg, data }`。分页参数使用 `PageParams`，分页数据使用 `PageResult<T>`，翻页和查询由页面处理。
- 请求层处理网络错误和登录失效。后台轮询可用 `{ silent: true }` 关闭请求错误提示，参见[未读数接口](../main/src/api/notice.ts)。
- [session.ts](request/session.ts) 记录登录版本。收到 HTTP 或业务 401 时，只有当前登录发出的请求能触发[主应用退出](../main/src/session/index.ts)。

## 公共配置改在哪里

| 修改目标 | 文件 |
| --- | --- |
| 颜色、字号、间距及表头背景变量 `--table-header` | [variables.css](css/variables.css) |
| 全局布局、列表滚动区域、窄屏分页和表单排列 | [base.css](css/base.css) |
| Element Plus 主题、分页、抽屉和弹窗的共用样式 | [element.css](css/element.css) |
| 应用列表、分组函数和菜单类型 | [constants/apps.ts](constants/apps.ts) 从 [apps.json](../apps/apps.json) 读取应用信息 |
