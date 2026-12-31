# 前端请求与公共类型

## 请求

把业务接口和相关类型放在应用的 `src/api` 目录。使用 [`@Passets/request`](request/index.ts) 时，路径从 `/` 写起，请求会自动添加 `/api` 前缀并携带当前登录令牌。

以[通知管理](../apps/system/src/api/notice.ts)为例，泛型参数描述响应中的 `data`。

```ts
import request from "@Passets/request";
import type { PageParams, PageResult } from "@Passets/types/page";
import type { NoticeFilters, NoticeItem } from "@/api/notice";

const getNoticeDetail = (id: number) =>
  request.get<NoticeItem>("/system/notice/getDetail", { params: { id } });

const getNoticeList = (data: NoticeFilters & PageParams) =>
  request.post<PageResult<NoticeItem>>("/system/notice/getList", data);
```

GET 的 `params` 支持字符串、数字和布尔值，忽略 `null` 和 `undefined`。POST 的请求体按 JSON 发送。

## 处理结果

- **业务结果**。请求成功返回 `{ code, msg, data }`。`code === 200` 时读取 `data`，其他业务码由页面提示 `msg`。
- **请求失败**。网络异常、超时或 HTTP 错误会使请求抛出异常。请求层已统一提示，页面捕获后结束加载即可。轮询类 GET 请求可传 `{ silent: true }` 关闭提示。
- **登录失效**。HTTP 401 由主应用处理，静默请求也会生效。

详情加载可参考[通知表单](../apps/system/src/views/notice/detail.vue)。分页列表直接把查询函数传给 [`useTablePagination`](../components/README.md#表格和分页)。

## 公共类型

| 导入路径 | 用途 |
| --- | --- |
| [`@Passets/types/page`](types/page.ts) | `PageQuery` 接收页面参数，`PageParams` 和 `PageResult<T>` 描述分页请求与结果 |
| [`@Passets/types/user`](types/user.ts) | `UserInfo` 描述登录用户 |
