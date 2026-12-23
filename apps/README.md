# 子应用开发

内部和外部子应用共用[启动入口](main.ts)和菜单格式。按[快速开始](../README.md#快速开始)连接后端，运行 `pnpm run dev --apps system,example`，从[主应用](http://localhost:8800)登录。直接打开子应用端口不会挂载业务页面。

[登录用户与权限](#登录用户与权限) · [跳转与传参](#跳转与传参) · [应用间通信](#应用间通信) · [请求与登录失效](#请求与登录失效) · [页面卸载与清理](#页面卸载与清理) · [新增页面](#新增页面) · [菜单与页签](#多级菜单和隐藏页) · [创建和发布应用](#创建和发布应用)

## 登录用户与权限

在页面的 `<script setup>` 中调用 `window.$wujie!.props.getUserInfo()`。主应用同步返回当前登录用户的只读快照，不发请求。主应用没有用户信息或本次子应用挂载已失效时返回 `null`。

```vue
<script setup lang="ts">
import { ElAvatar } from "element-plus";

const user = window.$wujie!.props.getUserInfo();
</script>

<template>
  <div v-if="user">
    <el-avatar :src="user.avatar">{{ user.name.slice(0, 1) }}</el-avatar>
    {{ user.name }}（{{ user.username }}）
  </div>
  <span v-else>暂无用户信息</span>
</template>
```

返回类型为 `Readonly<UserInfo> | null`。字段见[用户类型](../assets/types/user.ts)。

| 字段 | 类型 | 含义 |
| --- | --- | --- |
| `id` | `number` | 登录用户 ID |
| `name`、`username` | `string` | 姓名、登录账号 |
| `avatar` | `string` | 头像地址 |
| `role` | `string` | 角色标识 |
| `permissions` | `string` | 逗号分隔的权限键或 `all` |

快照不含 token，也不会随会话变化自动更新。在页面初始化或执行操作时读取，避免在模块顶层缓存。编辑表单可用 `const form = ref({ name: user?.name ?? "" })` 创建独立的可写数据。

页面权限由[主应用路由守卫](../main/src/router/permission.ts)按菜单 `key` 校验。子应用统一在页面的 `<script setup>` 中从 `window.$wujie!.props` 解构 `hasPermission`。模板用 `v-if="hasPermission('权限键')"` 控制按钮显隐，脚本直接调用 `hasPermission(key)` 判断操作权限。

例如在 [system 通知管理](system/src/views/notice/index.vue)中，进入页面需要 `system_notice`，新增通知还需要 `notice_add`。

```vue
<script setup lang="ts">
import { ElButton, ElDialog } from "element-plus";
import { ref } from "vue";

const { hasPermission } = window.$wujie!.props;
const editing = ref(false);
</script>

<template>
  <el-button v-if="hasPermission('notice_add')" @click="editing = true">
    新增通知
  </el-button>
  <el-dialog v-model="editing" title="新增通知">在这里放通知表单</el-dialog>
</template>
```

前端权限只控制界面。生产接口还需在服务端校验身份和操作权限。[演示后端](../backend/README.md)允许匿名读写部分业务数据。

## 跳转与传参

应用内和[跨应用跳转](#跨应用跳转)统一使用 `openPage(options)`。直接传入对象，编辑器会提示可用字段。

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `path` | 是 | 目标页面在菜单中登记的 `url` |
| `appKey` | 否 | [应用清单](apps.json)中的目标应用标识，省略时默认当前子应用 |
| `query` | 否 | 业务参数，值为字符串或数字。与目标应用标识同名的字段会被忽略 |

例如从 [example 用户列表](example/src/views/list/index.vue)打开隐藏的[详情页](example/src/views/list/detail/index.vue)，再返回列表。

```ts
const { hasPermission, openPage } = window.$wujie!.props;

function showDetail(id: number) {
  if (hasPermission("example_list_detail")) {
    openPage({ path: "/list/detail", query: { id } });
  }
}

function backToList() {
  if (hasPermission("example_list")) openPage({ path: "/list" });
}
```

`showDetail(1)` 对应 `/admin/example?example=%2Flist%2Fdetail&id=1`。主应用负责地址、页签、前进和后退。

详情页通过 Vue props 接收业务参数。数字进入地址后会变成字符串，重复参数可能是数组。直接打开地址时也要处理缺失或无效的 ID。

```vue
<script setup lang="ts">
import type { PageQuery } from "@Passets/types/page";

const { query } = defineProps<{ query?: PageQuery }>();
const id = typeof query?.id === "string" ? Number(query.id) : 0;
</script>

<template>
  <p v-if="Number.isSafeInteger(id) && id > 0">当前记录 {{ id }}</p>
  <p v-else>记录 ID 无效</p>
</template>
```

## 应用间通信

业务页面在 `<script setup>` 中从 `window.$wujie!.props` 按需解构方法，参数和返回值类型会自动推导。

| 方法 | 用途 |
| --- | --- |
| `getUserInfo()` | 获取登录用户的只读快照 |
| `hasPermission(key)` | 判断页面或操作权限 |
| `openPage(options)` | 打开当前应用的页面，传入 `appKey` 可跨应用跳转 |
| `emitEvent(name, payload?)` | 向当前已订阅的监听者广播事件 |
| `onEvent(name, handler)` | 订阅事件，返回取消订阅函数 |

### 跨应用跳转

例如从 system 打开 example 的[用户详情](example/src/menus.json)，将 `appKey` 设为 `"example"`。参数规则和接收方式见[跳转与传参](#跳转与传参)。

```ts
const { hasPermission, openPage } = window.$wujie!.props;

function openExample(id: number) {
  if (hasPermission("example_list_detail")) {
    openPage({ appKey: "example", path: "/list/detail", query: { id } });
  }
}
```

主应用会校验目标页面权限。无权限进入 403，应用或页面不存在进入 404。只在地址中传可公开的参数，跨应用传递记录时建议传 ID，再由目标页面查询详情。

### 保存后返回列表

独立编辑页可在[菜单配置](#多级菜单和隐藏页)中设置 `keepTab: false`。保存成功后跳转到列表，主应用会自动移除编辑页的临时页签。保存失败时留在原页。

```ts
import { updatePerson, type PersonPayload } from "@/api/person";

const { hasPermission, openPage } = window.$wujie!.props;

async function savePerson(data: PersonPayload & { id: number }) {
  const res = await updatePerson(data).catch(() => null);
  if (res?.code === 200 && hasPermission("example_list"))
    openPage({ path: "/list" });
}
```

### 实时广播与取消订阅

广播仅在当前工作区内实时投递，不缓存、不补发。工作区一次只展示一个子应用，保留页签不代表页面仍在监听。跳转前发出的事件无法送达尚未挂载的目标页，随跳转传数据请用 `openPage` 的 `query`。

例如 [system 通知管理](system/src/views/notice/index.vue)在新增、编辑或删除成功后广播变更，[主应用铃铛](../main/src/components/header/notification-bell.vue)收到后重新查询当前用户的未读数。

```ts
const { emitEvent } = window.$wujie!.props;
emitEvent("system:notice-changed");
```

子应用也可以订阅主应用发出的事件。下面以主应用广播 `main:report-ready`、携带数字报表 ID 为例。事件名由收发双方约定，载荷类型为 `unknown`，使用前先校验。避免广播 token、个人资料等敏感数据。

```ts
import { onBeforeUnmount, ref } from "vue";

const { onEvent } = window.$wujie!.props;
const reportId = ref<number>();
const stop = onEvent("main:report-ready", (id) => {
  if (typeof id === "number" && Number.isSafeInteger(id)) reportId.value = id;
});
onBeforeUnmount(stop);
```

组件提前卸载时调用 `stop()` 取消自己的监听。换页或切换应用时，主应用还会清理该页面剩余的订阅。

## 请求与登录失效

在子应用的 `src/api` 中使用 [@Passets/request](../assets/README.md#请求)，从 [@Passets/types/page](../assets/types/page.ts) 引入分页类型。请求会自动带上 `/api` 前缀和当前 token。以 [example 人员接口](example/src/api/person.ts) 为例。

```ts
import request from "@Passets/request";
import type { PageParams, PageResult } from "@Passets/types/page";
import type { PersonItem } from "@/api/person";

const getDetail = (id: number) =>
  request.get<PersonItem>("/example/person/getDetail", { params: { id } });

const getList = (data: PageParams) =>
  request.post<PageResult<PersonItem>>("/example/person/getList", data);
```

网络错误和 HTTP 401 会拒绝请求。只有 HTTP 401 会触发统一的登录失效处理，页面无需自行跳转。HTTP 200 响应由页面检查 `code` 和 `msg`。

## 页面卸载与清理

公共入口在切换页面或参数时重新创建页面组件。以下示例在首次挂载和网络恢复时查询第一页。页面卸载时应移除监听并清理定时器。

```ts
import { onBeforeUnmount, onMounted, ref } from "vue";
import { getPersonList, type PersonItem } from "@/api/person";

const rows = ref<PersonItem[]>([]);
const error = ref("");

async function refresh() {
  const res = await getPersonList({ pageNumber: 1, pageSize: 10 }).catch(
    () => null,
  );
  error.value = res?.code === 200 ? "" : res?.msg || "查询失败";
  rows.value = res?.code === 200 ? res.data.list : [];
}

onMounted(() => {
  void refresh();
  window.addEventListener("online", refresh);
});
onBeforeUnmount(() => window.removeEventListener("online", refresh));
```

## 页面索引

菜单路径对应 `src/views/<路径>/index.vue`。例如 `/admin/system?system=%2Frole` 打开 [system/src/views/role/index.vue](system/src/views/role/index.vue)。

| 应用 | 页面源码 |
| --- | --- |
| [system 菜单](system/src/menus.json) | [用户管理](system/src/views/user/index.vue) · [角色管理](system/src/views/role/index.vue) · [权限管理](system/src/views/permission/index.vue) · [通知管理](system/src/views/notice/index.vue) |
| [example 菜单](example/src/menus.json) | [用户列表](example/src/views/list/index.vue) · [用户详情](example/src/views/list/detail/index.vue) · [图表](example/src/views/echarts/index.vue) · [数据大屏](example/src/views/big-screen/index.vue) · [Markdown 编辑器](example/src/views/editor/md/index.vue) · [富文本编辑器](example/src/views/editor/rt/index.vue) |
| out-app | [列表](https://github.com/pbstar/pbstar-admin-out-app/blob/v0.6.x/src/views/list/index.vue)（与 CLI 模板相同的空列表） |

## 开发列表

`@` 指向当前应用的 `src`。目录按需创建，组件按需导入。入口统一设置中文和样式。

| 位置 | 用途 | 示例 |
| --- | --- | --- |
| `api` | 接口、参数和返回类型 | [通知](system/src/api/notice.ts) · [用户](system/src/api/user.ts) · [示例人员](example/src/api/person.ts) |
| `views` | 查询、分页、增删改查和表单 | [通知列表](system/src/views/notice/index.vue) · [通知表单](system/src/views/notice/detail.vue) |
| `constants` | 列表与表单共用的选项 | [通知类型](system/src/constants/notice.ts) · [人员选项](example/src/constants/person.ts) |
| `components` | 应用内复用的组件 | [图表](example/src/components/charts/chart.vue) |

通知列表监听页码和每页条数，调用 `initTable` 查询。[用户列表](system/src/views/user/index.vue)单独加载角色选项，加载失败可在角色筛选处重试，不影响用户查询。

详情接口直接接收 ID，例如 `getNoticeDetail(props.id)`。通知表单加载完成后，列表在 `handleSave` 中读取 `form.detailInfo`，校验并提交。[角色表单](system/src/views/role/detail.vue)和[权限表单](system/src/views/permission/detail.vue)在 `getFormValue()` 中转换或校验数据。保存成功后关闭抽屉、刷新列表。删除操作见[删除确认与结果提示](../assets/README.md#删除确认与结果提示)，布局见[共享组件](../components/README.md)。

## 新增页面

1. 在 [system/src/menus.json](system/src/menus.json) 加入菜单。权限键全局唯一，路径在应用内唯一。
2. 创建 `system/src/views/department/index.vue`，在根目录运行 `pnpm run check`。
3. 在权限管理中选择应用和权限分组，登记同名权限键。给角色授权后重新登录。

```json
{
  "key": "system_department",
  "name": "部门管理",
  "url": "/department",
  "icon": "OfficeBuilding"
}
```

应用和菜单的 `icon` 取自[导航图标清单](../main/src/navigation/icons.ts)。在 `navIcons` 注册新图标后，CLI 也会提供该选项。菜单省略图标时留空，未知图标回退到 `Grid`。

## 多级菜单和隐藏页

[示例菜单](example/src/menus.json)用 `children` 嵌套分组。分组省略 `url` 字段，没有可见子项时自动隐藏。页面的 `url` 必须是以 `/` 开头的路径。

以下三个字段相互独立，只能配置在页面上。访问页面时始终按该页的 `key` 校验权限。

| 字段 | 默认值 | 作用 |
| --- | --- | --- |
| `showInMenu` | `true` | 设为 `false` 时，页面不出现在侧栏和应用入口中，仍可通过地址或 `openPage` 访问 |
| `activeMenu` | 当前页面路径 | 指定侧栏要高亮的菜单路径，必须指向本应用内的可见页面 |
| `keepTab` | `true` | 设为 `false` 时，访问期间显示并高亮临时页签，离开后自动移除 |

例如 [example 用户详情](example/src/menus.json)不单独显示在菜单中。打开详情时，侧栏高亮「用户列表」，页签栏高亮「用户详情」。列表和详情分别授权，跳转示例见[跳转与传参](#跳转与传参)。

```json
{
  "key": "example_list_detail",
  "name": "用户详情",
  "url": "/list/detail",
  "showInMenu": false,
  "activeMenu": "/list",
  "keepTab": false
}
```

从用户 1 切换到用户 2 时，页签栏只显示当前用户的详情页签。返回列表后，详情页签自动消失。浏览器仍可前进、后退，重新进入详情页会再次显示临时页签。

## 创建和发布应用

运行 `pnpm run create`。内部和外部应用共用模板。[apps.json](apps.json) 登记标识、名称、图标、端口和生产入口 `proUrl`。首页和顶栏按清单顺序展示有权限的应用。

CLI 通过 [.gitmodules](../.gitmodules) 的 `path = apps/<appKey>` 识别外部应用。创建外部应用前，请配置好 Git 提交身份。

1. 提供 Git 地址。仓库须无提交，或默认分支为空、仅有一个 README。CLI 保留 README，遇到其他内容会终止。
2. CLI 在子仓库本地提交模板，自动登记子模块，在主仓库暂存 `.gitmodules` 和子模块指针。CLI 不提交主仓库，也不推送。
3. 先运行 `git -C apps/<应用标识> push -u origin HEAD` 推送子应用，再将 `apps/apps.json` 与已暂存的子模块变更一起提交到主仓库。

发布前填写 `proUrl`。主应用打包菜单，子应用打包页面，菜单变更时同步发布主应用。
