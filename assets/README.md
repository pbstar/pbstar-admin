# 请求与公共类型

`@Passets` 提供主应用和子应用共用的业务资源。单个应用的接口和业务类型放在自己的 `src/api`。

## 请求

从 `@Passets/request` 导入 `request`。接口路径直接写后端路径，请求会自动带上 `/api` 前缀和当前登录令牌。以[人员接口](../apps/example/src/api/person.ts)为例。

```ts
import request from "@Passets/request";
import type { PageParams, PageResult } from "@Passets/types/page";
import type { PersonFilters, PersonItem } from "@/api/person";

const getPersonDetail = (id: number) =>
  request.get<PersonItem>("/example/person/getDetail", { params: { id } });

const getPersonList = (data: PersonFilters & PageParams) =>
  request.post<PageResult<PersonItem>>("/example/person/getList", data);
```

页面检查 `code` 并处理业务失败。请求层会提示网络错误，收到 HTTP 401 时统一处理登录失效。轮询类 GET 请求可传 `{ silent: true }` 关闭默认错误提示。

```ts
import { ElMessage } from "element-plus";
import { updatePerson, type PersonItem } from "@/api/person";

async function save(data: PersonItem) {
  const res = await updatePerson(data).catch(() => null);
  if (!res) return;
  if (res.code !== 200) return ElMessage.error(res.msg || "保存失败");
  ElMessage.success("保存成功");
}
```

删除前可直接调用 `ElMessageBox.confirm`。取消时结束操作，成功后再刷新列表，完整写法见[通知列表](../apps/system/src/views/notice/index.vue)。

## 公共类型

| 导入路径 | 可用内容 |
| --- | --- |
| [@Passets/types/page](types/page.ts) | `PageQuery` 接收[页面参数](../apps/README.md#跳转与传参)，`PageParams` 和 `PageResult<T>` 描述分页请求与结果 |
| [@Passets/types/user](types/user.ts) | `UserInfo` 描述[登录用户](../apps/README.md#登录用户与权限) |

类型用 `import type` 引入。生成应用选项时，从 [@Passets/constants/apps](constants/apps.ts) 导入 `apps`。页面布局与样式见[共享组件](../components/README.md)和[颜色、间距变量](css/variables.css)。
