# 公共类型、请求和样式

`assets` 存放主应用和子应用业务页面共用的资源，通过 `@Passets` 引入。

## 公共类型

通过 `import type` 按文件引入。各应用的业务接口及其专用类型放在自己的 `src/api`。

| 文件 | 用途 |
| --- | --- |
| [types/page.ts](types/page.ts) | 页面参数 `PageQuery`、分页参数 `PageParams` 和分页结果 `PageResult<T>` |
| [types/user.ts](types/user.ts) | 登录用户 `UserInfo`，见[获取当前用户](../apps/README.md#登录用户与权限) |

应用清单从 `@Passets/constants/apps` 获取。请求方法与分页类型的用法见[子应用请求示例](../apps/README.md#请求与登录失效)。

## 请求

[请求层](request/index.ts)添加 `/api` 前缀和当前 token，返回 `{ code, msg, data }`。参见[通知接口](../apps/system/src/api/notice.ts)。

- GET 使用 `request.get(url, { params })`，POST 使用 `request.post(url, data)`。
- 分页参数用 `PageParams`，响应数据用 `PageResult<T>`。页面负责查询和翻页。
- 网络错误默认提示。[未读数轮询](../main/src/api/notice.ts)通过 `{ silent: true }` 静默请求。
- 登录失效时统一处理 HTTP 401，页面无需自行跳转登录页。

### 删除确认与结果提示

[通知列表](../apps/system/src/views/notice/index.vue)直接调用 Element Plus 的 `ElMessageBox.confirm`。取消或关闭弹窗时不发请求。页面根据 `code` 判断结果，业务失败时优先显示接口返回的 `msg`，删除成功后才广播变更并刷新列表。请求被拒绝时直接返回，避免重复提示。

```ts
import { ElMessage, ElMessageBox } from "element-plus";
import { deleteNotices, type NoticeItem } from "@/api/notice";

const { emitEvent } = window.$wujie!.props;

async function handleDelete(row: NoticeItem, refresh: () => void) {
  const message = `确定删除「${row.title}」吗？`;
  const confirmed = await ElMessageBox.confirm(message, "确认删除", {
    type: "warning",
    confirmButtonText: "删除",
    confirmButtonType: "danger",
  }).catch(() => false);
  if (!confirmed) return;
  const res = await deleteNotices([row.id]).catch(() => null);
  if (!res) return;
  if (res.code !== 200) return ElMessage.error(res.msg || "删除失败");
  ElMessage.success("删除成功");
  emitEvent("system:notice-changed");
  refresh();
}
```

## 公共配置

| 文件 | 内容 |
| --- | --- |
| [variables.css](css/variables.css) | 颜色、字号、间距和表头背景 `--table-header` |
| [base.css](css/base.css) | 页面布局、列表滚动、窄屏分页和表单排列 |
| [element.css](css/element.css) | Element Plus 主题、分页、抽屉和弹窗样式 |
| [constants/apps.ts](constants/apps.ts) | 导出[应用清单](../apps/apps.json) `apps` |
