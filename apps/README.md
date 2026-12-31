# 子应用开发

在现有应用中添加页面，只需创建页面文件、登记菜单并授权。要独立发布一组业务页面，可先[创建子应用](../develop/README.md#创建应用)。

## 新增页面

以系统应用的「部门管理」为例。按[快速开始](../README.md#快速开始)启动项目后，完成以下三步。

### 创建页面

在 `apps/system/src/views/department/index.vue` 写入以下内容。子应用里的 `@` 指向自己的 `src` 目录。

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

### 登记菜单

把下面的对象追加到 [system/src/menus.json](system/src/menus.json) 的数组中。`url` 对应 `src/views` 下的页面目录，无需另写路由。

```json
{
  "key": "system_department",
  "name": "部门管理",
  "url": "/department",
  "icon": "OfficeBuilding"
}
```

### 授权并验证

运行 `pnpm run check` 检查页面和菜单。用 `admin` 登录，进入「系统应用 → 权限管理」，选择目标应用。先创建或选择分组，再新增「菜单」权限，标识填菜单的 `key`，本例为 `system_department`。

在「角色管理」为目标角色勾选该权限。用该角色的账号重新登录，确认能从侧栏打开新页面。发布时[同时构建主应用和对应子应用](../develop/README.md#构建与发布)。

## 菜单与页签

每个页面都要有名称 `name`、权限标识 `key` 和路径 `url`。`key` 全局唯一，不能用 `all`，也不能包含逗号或空白字符。`url` 在应用内唯一，以 `/` 开头。多级菜单用 `name` 和 `children` 分组。

| 想要的效果 | 菜单配置 |
| --- | --- |
| 在侧栏显示，打开后有独立页签 | 填写基本字段即可 |
| 详情或编辑页沿用列表的高亮和页签 | `activeMenu` 填本应用内普通菜单的 `url` |
| 只在[快捷面板](#快捷面板)中打开 | 设置 `isPanel: true`，省略 `activeMenu` |

例如，[示例应用](example/src/menus.json)的「用户详情」和「用户列表」共用页签。

```json
{
  "key": "example_list_detail",
  "name": "用户详情",
  "url": "/list/detail",
  "activeMenu": "/list"
}
```

从详情点击「用户列表」页签会重新打开列表，筛选条件和页码会重置。列表和详情分别授权。只有详情权限的账号可以通过链接打开详情，但看不到列表菜单和页签。

### 应用清单

[apps.json](apps.json) 中的 `appKey` 用于跨应用跳转，`devPort` 和 `proUrl` 分别指定开发端口和生产入口。业务页面可用 `import { apps } from "@Papps/manifest"` 读取全部应用，权限判断用 `hasPermission`。

### 导航图标

应用和菜单的 `icon` 可填 [Element Plus 图标名](https://element-plus.org/zh-CN/component/icon.html)或完整的 HTTP(S) 图片地址。侧栏收起时只显示图标，建议为一级菜单配置 `icon`。

## 登录用户与权限

在子应用的 `<script setup>` 中通过 [`window.$wujie!.props`](../main/src/micro/props.ts) 获取主应用提供的方法。

```ts
const { getUserInfo, hasPermission } = window.$wujie!.props;
const user = getUserInfo();
const canAdd = hasPermission("notice_add");
```

`getUserInfo()` 返回只读的[用户信息](../assets/types/user.ts)或 `null`，不含 token。`hasPermission(key)` 可判断菜单和按钮权限。例如[通知管理](system/src/views/notice/index.vue)的页面权限是 `system_notice`，新增按钮单独使用 `notice_add`。两项权限都需要登记并授权。

## 跳转与传参

`openPage` 在工作区打开页面。`path` 填菜单的 `url`，跨应用时加上目标 `appKey`。

```ts
const { openPage } = window.$wujie!.props;
openPage({ appKey: "example", path: "/list/detail", query: { id: 1 } });
```

`query` 的值可以是字符串或数字，与目标 `appKey` 同名的参数会被忽略。参数会出现在地址栏中，建议只传记录 ID。[详情页](example/src/views/list/detail/index.vue)通过 props 接收参数，数字会转成字符串，重复参数可能是数组。

```ts
import type { PageQuery } from "@Passets/types/page";

const { query } = defineProps<{ query?: PageQuery }>();
const id = typeof query?.id === "string" ? Number(query.id) : 0;
```

## 快捷面板

按[菜单配置](#菜单与页签)登记面板页并授权。点击右侧悬浮按钮或调用 `openPanel()` 可打开面板。要直接打开[用户权限查询](system/src/views/user-permission/index.vue)并指定账号，可传入目标页面和参数。

```ts
const { openPanel } = window.$wujie!.props;
openPanel({
  appKey: "system",
  path: "/user-permission",
  query: { username: "common" },
});
```

面板参数不会写入地址栏。最小化可保留页面状态，关闭会卸载页面。在面板内调用 `openPage`，目标页面会在工作区打开。

## 应用间通信

两个页面同时打开时，用 `emitEvent(name, payload)` 发送消息，用 `onEvent(name, handler)` 订阅。组件卸载时取消订阅。

```ts
import { onBeforeUnmount, ref } from "vue";

const { onEvent } = window.$wujie!.props;
const username = ref("");
const stop = onEvent("system:user-viewed", (value) => {
  if (typeof value === "string") username.value = value;
});
onBeforeUnmount(stop);
```

消息只发给当时已订阅的页面。如果先打开用户详情，再打开面板，[用户权限查询](system/src/views/user-permission/index.vue)会在订阅后通知[用户详情](system/src/views/user/detail.vue)重新发送当前账号。

## 外部网站

菜单 `url` 仍填本地页面路径，在页面中用 iframe 嵌入可信站点。可参考[工作区中的掘金首页](example/src/views/website/home/index.vue)和[面板中的有道翻译](example/src/views/website/youdao/index.vue)。站点禁止嵌入时，改用新窗口链接。

## 常用页面示例

- [分页列表](../components/README.md#表格和分页) · [通知表单](system/src/views/notice/detail.vue) · [角色权限树](system/src/views/role/detail.vue)
- [图表](example/src/views/echarts/index.vue) · [大屏](example/src/views/big-screen/index.vue) · [Markdown 编辑器](example/src/views/editor/md/index.vue) · [富文本编辑器](example/src/views/editor/rt/index.vue)
