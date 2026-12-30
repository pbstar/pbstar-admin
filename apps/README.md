# 子应用开发

先按[快速开始](../README.md#快速开始)启动项目，从[主应用](http://localhost:8800)登录。需要独立应用时先[创建应用](../develop/README.md#创建应用)。

[新增页面](#新增页面) · [菜单与页签](#菜单与页签) · [登录用户与权限](#登录用户与权限) · [跳转与传参](#跳转与传参) · [快捷面板](#快捷面板) · [应用间通信](#应用间通信) · [外部网站](#外部网站) · [常用页面示例](#常用页面示例)

## 新增页面

**1. 创建页面**

`@` 指向当前子应用的 `src`。页面放在 `views`，接口和业务类型放在 `api`，共用选项放在 `constants`，应用内复用的组件放在 `components`。

以「部门管理」为例，在 `apps/system/src/views/department/index.vue` 创建页面，对应菜单路径 `/department`，无需注册路由。

```vue
<script setup lang="ts">
import { PTitle } from "@Pcomponents";
</script>

<template>
  <div class="p-page">
    <p-title title="部门管理" icon="OfficeBuilding" />
  </div>
</template>
```

**2. 添加菜单**

将以下配置追加到 [system/src/menus.json](system/src/menus.json) 数组。`key` 是全局唯一的权限标识，不能用 `all`，也不能包含逗号或空白字符。`url` 在当前应用内唯一。`icon` 可省略，写法见[导航图标](#导航图标)。

```json
{
  "key": "system_department",
  "name": "部门管理",
  "url": "/department",
  "icon": "OfficeBuilding"
}
```

**3. 授权并验证**

运行 `pnpm run check` 检查菜单和页面，再用 `admin` 登录。

- 在「系统应用 → 权限管理」选择目标应用。没有分组时先建分组，再新增「菜单」权限，标识填 `system_department`。
- 在「角色管理」为目标角色勾选该权限。用该角色的账号重新登录，确认侧栏能打开「部门管理」。

菜单由主应用加载。发布时需[同时构建主应用和子应用](../develop/README.md#构建与发布)。

## 菜单与页签

多级菜单的分组填写 `name`、`children` 和可选的 `icon`。详情页也要登记菜单并单独授权。下面的[用户详情](example/src/menus.json)打开时高亮「用户列表」，离开时自动移除详情页签。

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

| 页面字段 | 默认值 | 何时修改 |
| --- | --- | --- |
| `isPanel` | `false` | 只在[快捷面板](#快捷面板)中打开的页面设为 `true` |
| `showInMenu` | `true` | 普通页设为 `false` 可隐藏侧栏入口，仍可通过 `openPage` 打开 |
| `activeMenu` | 当前路径 | 详情页填本应用内可见的列表路径，让侧栏保持高亮 |
| `keepTab` | `true` | 临时页设为 `false`，离开后移除页签，浏览器仍可后退 |

[历史页签](../main/src/components/tabs/history-tabs.vue)优先显示当前页面，放不下的页签可在「更多页签」中找到。

### 应用清单

在 [apps.json](apps.json) 中维护应用信息。页面需要展示应用名称时，从 [`@Papps/manifest`](manifest.ts) 读取清单。清单包含所有已登记的应用，不能用于判断用户权限。

```ts
import { apps } from "@Papps/manifest";

const appNames = new Map(apps.map((app) => [app.appKey, app.name]));
```

### 导航图标

[应用清单](apps.json)和子应用的 `src/menus.json` 都用 `icon` 配置图标。菜单分组、普通页和快捷面板页写法相同。

| 图标来源 | 配置示例 | 用法 |
| --- | --- | --- |
| [Element Plus 图标库](https://element-plus.org/zh-CN/component/icon.html) | `"icon": "Cpu"` | 直接填组件名，区分大小写，无需注册 |
| 远程图片 | `"icon": "https://example.com/icon.jpg"` | 填写完整的 HTTP 或 HTTPS 图片地址，推荐 HTTPS |

侧栏收起时只显示图标，建议为一级菜单配置 `icon`。远程图标示例见[掘金和有道翻译](example/src/menus.json)。页面内的 [PIcon 和 PTitle](../components/README.md#图标和标题) 也支持这两种写法。

## 登录用户与权限

在页面的 `<script setup>` 中从 `window.$wujie!.props` 按需解构方法。`getUserInfo()` 同步返回[用户信息](../assets/types/user.ts)的只读快照，可能为 `null`。快照不含 token，需要最新信息时重新调用。

```vue
<script setup lang="ts">
import { ElButton } from "element-plus";

const { getUserInfo, hasPermission, openPage } = window.$wujie!.props;
const user = getUserInfo();
</script>

<template>
  <span>{{ user?.name ?? "未登录" }}</span>
  <el-button
    v-if="hasPermission('system_notice')"
    @click="openPage({ appKey: 'system', path: '/notice' })"
  >
    通知管理
  </el-button>
</template>
```

`hasPermission(key)` 同时支持菜单和按钮权限。例如进入[通知管理](system/src/views/notice/index.vue)需要 `system_notice`，新增按钮用 `v-if="hasPermission('notice_add')"`。按钮权限也要登记并授权，服务端仍需校验操作权限。

## 跳转与传参

`openPage` 在主工作区打开普通页，`openPanel` 在快捷面板打开页面。两者共用 `OpenPageOptions`。

| 参数 | 用法 |
| --- | --- |
| `path` | 目标页面在菜单中的 `url` |
| `appKey` | 默认使用当前应用，跨应用时填[目标应用标识](apps.json) |
| `query` | 可选，值为字符串或数字。参数名不能与目标应用的 `appKey` 相同 |

```ts
const { openPage } = window.$wujie!.props;

// 在 example 列表中打开详情
function showDetail(id: number) {
  openPage({ path: "/list/detail", query: { id } });
}

// 从其他应用打开 example 列表
function showList() {
  openPage({ appKey: "example", path: "/list" });
}
```

`openPage` 会将参数写入地址栏，`openPanel` 只在面板内保留参数。两者都通过页面的 `query` 属性传值，数字会转成字符串。地址栏中的同名参数可能解析为数组。建议只传记录 ID，由[详情页](example/src/views/list/detail/index.vue)查询数据。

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

独立编辑页可设置 `keepTab: false`。保存成功后调用 `openPage({ path: "/list" })` 返回本应用列表，保存失败时留在原页。

## 快捷面板

点击右侧悬浮按钮或无参调用 `openPanel()`，首次打开时显示可选页面，之后默认打开上次的页面。点击左上角的「返回页面列表」可重新选择。

- **移动和缩放**。悬浮窗默认大小为 600 × 600 像素。拖动标题栏移动窗口，拖动边框或四角调整大小。退出全屏后恢复原来的位置和大小。
- **最小化**。保留页面状态，点击右侧「已最小化」卡片即可恢复。
- **关闭**。卸载页面，保留上次打开的页面和参数，以及窗口的位置和大小。刷新或退出登录后恢复默认设置。

在子应用的 `src/menus.json` 中给页面加上 `isPanel: true`，按菜单 `key` 授权即可。例如[系统应用的用户权限查询](system/src/menus.json)。

```json
{
  "key": "system_userPermission",
  "name": "用户权限查询",
  "url": "/user-permission",
  "isPanel": true,
  "icon": "User"
}
```

面板页不显示在侧栏，也不生成页签。请省略 `showInMenu`、`activeMenu` 和 `keepTab`。快捷面板按[应用清单](apps.json)和菜单顺序列出已授权的面板页，没有可用页面时隐藏入口。

```ts
const { openPanel } = window.$wujie!.props;

function showPermissions(username: string) {
  openPanel({
    appKey: "system",
    path: "/user-permission",
    query: { username },
  });
}
```

在面板内调用 `openPanel` 可切换面板页。调用 `openPage` 会在主工作区打开普通页，同时让面板退出全屏。

## 应用间通信

`emitEvent` 只向当前已挂载的页面广播事件。面板最小化后仍能接收消息。页面卸载时，调用 `onEvent` 返回的函数取消监听。

在快捷面板打开[用户权限查询](system/src/views/user-permission/index.vue)，再到「系统应用 → 用户管理」点击「查看」。[用户详情](system/src/views/user/detail.vue)加载后会广播账号，面板随即查询该用户的权限。若先打开详情，查询页挂载后会通知详情页再发一次账号。

```ts
// view 表示查看模式，ready 在详情加载成功后变为 true
import { onBeforeUnmount, watch } from "vue";

const { emitEvent, onEvent, hasPermission } = window.$wujie!.props;
if (view.value && hasPermission("system_userPermission")) {
  const sendUsername = () => {
    if (ready.value) emitEvent("system:user-viewed", detailInfo.value.username);
  };
  watch(ready, sendUsername);
  const stop = onEvent("system:permission-query-ready", sendUsername);
  onBeforeUnmount(stop);
}
```

```ts
// 权限查询中，reset 会清空姓名并按账号从第一页查询
import { onBeforeUnmount } from "vue";

const { onEvent, emitEvent } = window.$wujie!.props;
const stop = onEvent("system:user-viewed", (username) => {
  if (typeof username === "string") reset(username);
});
onBeforeUnmount(stop);
emitEvent("system:permission-query-ready");
```

## 外部网站

在[菜单配置](example/src/menus.json)中填写子应用路径，外部地址写在页面的 iframe 中。每个页面可单独授权。

- [掘金首页](example/src/views/website/home/index.vue)和[沸点](example/src/views/website/pins/index.vue)从「示例应用 → 外部网站」打开。
- [有道翻译](example/src/views/website/youdao/index.vue)设置了 `isPanel: true`，只在[快捷面板](#快捷面板)中打开。

```vue
<template>
  <iframe
    title="稀土掘金首页"
    src="https://juejin.cn/"
    referrerpolicy="no-referrer"
    sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
    style="display: block; width: 100%; height: 100%; border: 0"
  ></iframe>
</template>
```

只嵌入可信站点。需要单点登录时，由业务后端按目标系统的认证协议对接，勿将主应用 token 拼进网址。网站禁止嵌入时，可在页面里改用新窗口链接。

```html
<a href="https://juejin.cn/" target="_blank" rel="noopener noreferrer"
  >打开掘金</a
>
```

## 常用页面示例

| 场景 | 参考代码 |
| --- | --- |
| 筛选、分页、查询详情 | [列表查询](../assets/README.md#列表查询) · [表格和分页](../components/README.md#表格和分页) · [人员接口](example/src/api/person.ts) · [用户列表](example/src/views/list/index.vue) |
| 字段展示、加载失败提示 | [表单字段](../components/README.md#表单字段) · [用户头像和角色](system/src/views/user/detail.vue) · [健康状态](example/src/views/list/detail.vue) |
| 抽屉编辑、保存、删除确认 | [抽屉和弹窗](../components/README.md#抽屉和弹窗) · [通知列表](system/src/views/notice/index.vue) · [通知表单](system/src/views/notice/detail.vue) |
| 下拉选项、权限树 | [角色筛选](system/src/views/user/index.vue) · [角色表单](system/src/views/role/detail.vue) |
| 数据展示与编辑器 | [图表](example/src/views/echarts/index.vue) · [大屏](example/src/views/big-screen/index.vue) · [Markdown](example/src/views/editor/md/index.vue) · [富文本](example/src/views/editor/rt/index.vue) |
