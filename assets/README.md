# 共享请求与样式

各应用通过 `@Passets` 引入公共资源。业务接口和类型放在各应用的 `src/api`。

## 请求

[请求层](request/index.ts)添加 `/api` 前缀和当前 token，返回 `{ code, msg, data }`。参见[通知接口](../apps/system/src/api/notice.ts)。

- GET 使用 `request.get(url, { params })`，POST 使用 `request.post(url, data)`。
- 分页参数用 `PageParams`，响应数据用 `PageResult<T>`。页面负责查询和翻页。
- 网络错误默认提示。[未读数轮询](../main/src/api/notice.ts)通过 `{ silent: true }` 静默请求。
- 收到 HTTP 或业务 401 时，[会话版本](request/session.ts)确保只有当前会话的请求能触发[退出登录](../main/src/session/index.ts)。

## 公共配置

| 文件 | 内容 |
| --- | --- |
| [variables.css](css/variables.css) | 颜色、字号、间距和表头背景 `--table-header` |
| [base.css](css/base.css) | 页面布局、列表滚动、窄屏分页和表单排列 |
| [element.css](css/element.css) | Element Plus 主题、分页、抽屉和弹窗样式 |
| [constants/apps.ts](constants/apps.ts) | [应用清单](../apps/apps.json)和菜单类型 |
