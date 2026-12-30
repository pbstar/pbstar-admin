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

## 列表查询

分页列表使用 [usePagination](composables/usePagination.ts)。接口接收筛选条件和 `PageParams`，返回 `request` 封装的 `PageResult<T>`。页面绑定方式见[表格和分页](../components/README.md#表格和分页)。

```ts
import { ref } from "vue";
import { usePagination } from "@Passets/composables/usePagination";
import { getPersonList, type PersonFilters } from "@/api/person";

const filters = ref<PersonFilters>({});
const {
  page,
  pageNumber,
  pageSize,
  loading,
  error,
  search,
  reset,
  reload,
  reloadAfterDelete,
} = usePagination(getPersonList, filters);
```

初始化时自动查询第 1 页，每页 10 条。页码或每页条数变化会自动查询，页面无需额外监听。筛选条件使用可复制的普通数据。

| 方法 | 行为 |
| --- | --- |
| `search()` | 提交当前筛选条件，从第 1 页查询 |
| `reset()` | 恢复初始化时的筛选条件，从第 1 页查询，保留每页条数 |
| `reload()` | 用上次提交的条件刷新当前页，适用于重试和保存成功后刷新 |
| `reloadAfterDelete()` | 删除成功后调用。当前页仅有一条记录且页码大于 1 时回退一页，否则刷新当前页 |

翻页和刷新不会提交输入框中尚未搜索的修改。多次请求重叠时，只有最后一次请求能更新列表、错误和加载状态。

树形列表或自行管理页码的页面可以使用 [useListRequest](composables/useListRequest.ts)。传入查询函数和空结果，调用 `reload()` 触发查询。查询函数返回 `undefined` 时清空结果并忽略之前的请求，见[用户权限查询](../apps/system/src/views/user-permission/index.vue)。

## 公共类型

| 导入路径 | 可用内容 |
| --- | --- |
| [@Passets/types/page](types/page.ts) | `PageQuery` 接收[页面参数](../apps/README.md#跳转与传参)，`PageParams` 和 `PageResult<T>` 描述分页请求与结果 |
| [@Passets/types/user](types/user.ts) | `UserInfo` 描述[登录用户](../apps/README.md#登录用户与权限) |
