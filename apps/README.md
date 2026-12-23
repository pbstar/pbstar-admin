# 子应用开发

先按[快速开始](../README.md#快速开始)启动项目，从[主应用](http://localhost:8800)登录。已有应用可以直接新增页面，需要独立应用时先[创建应用](../develop/README.md#创建应用)。

[新增页面](#新增页面) · [菜单与页签](#菜单与页签) · [登录用户与权限](#登录用户与权限) · [跳转与传参](#跳转与传参) · [快捷工作台](#快捷工作台) · [应用间通信](#应用间通信) · [外部网站](#外部网站) · [列表与表单](#列表与表单)

## 新增页面

以「部门管理」为例，菜单路径 `/department` 对应 `apps/system/src/views/department/index.vue`。子应用无需单独注册路由。

**1. 创建页面**。在上述文件中写入以下内容。

```vue
<script setup lang="ts">
import { PTitle } from "@Pcomponents";
</script>

<template>
  <div class="p-page">
    <p-title title="部门管理" />
  </div>
</template>
```

**2. 添加菜单**。把下面的对象追加到 [system/src/menus.json](system/src/menus.json) 数组。`key` 是全局唯一的权限标识，`url` 在当前应用内唯一。`icon` 可省略，取值见[可用图标](../main/src/navigation/icons.ts)。

```json
{
  "key": "system_department",
  "name": "部门管理",
  "url": "/department",
  "icon": "OfficeBuilding"
}
```

**3. 授权并验证**。在根目录运行 `pnpm run check`，再用演示账号 `admin` 登录。

- 在「系统应用 → 权限管理」选择目标应用。没有分组时先建分组，再新增「菜单」权限，标识填 `system_department`。
- 在「角色管理」为目标角色勾选该权限。用该角色的账号重新登录，确认侧栏能打开「部门管理」。

## 菜单与页签

多级菜单用 `children` 分组，分组只填名称、图标和子项。详情页也要登记菜单并单独授权。下面的[用户详情](example/src/menus.json)打开时高亮「用户列表」，离开时自动移除详情页签。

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
| `isDrawer` | `false` | 只在[快捷工作台](#快捷工作台)中打开的页面设为 `true` |
| `showInMenu` | `true` | 普通页设为 `false` 可隐藏侧栏入口，仍可通过 `openPage` 打开 |
| `activeMenu` | 当前路径 | 详情页填本应用内可见的列表路径，让侧栏保持高亮 |
| `keepTab` | `true` | 临时页设为 `false`，离开后移除页签，浏览器仍可后退 |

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

`openPage` 在主工作区打开普通页，`openDrawer` 在右侧工作台打开抽屉页。两者共用 `OpenPageOptions`，`path` 填菜单的 `url`。省略 `appKey` 时默认使用调用方所属的应用，跨应用时填[目标应用标识](apps.json)。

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

`query` 只传字符串或数字，参数名避开目标 `appKey`。参数会出现在地址栏，建议只传记录 ID，再由[详情页](example/src/views/list/detail/index.vue)查询数据。数字会转成字符串，重复参数可能是数组。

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

## 快捷工作台

抽屉默认宽 600px，浮在主工作区右侧，可切换全屏。首次点击悬浮按钮或调用 `openDrawer()` 时，工作台首页列出可选页面。进入页面后，点击左上角的返回按钮可重新选择。

- **最小化**会保留页面和表单内容，点击右侧标有“已最小化”的页面名即可恢复。
- **关闭**会卸载页面。再次点击悬浮按钮或调用 `openDrawer()` 会用上次的参数重新打开该页面。刷新浏览器或退出登录后，下次从工作台首页开始。

在子应用的 `src/menus.json` 中给页面加上 `isDrawer: true`，按菜单 `key` 授权即可。例如[系统应用的用户权限查询](system/src/menus.json)。

```json
{
  "key": "system_userPermission",
  "name": "用户权限查询",
  "url": "/user-permission",
  "isDrawer": true,
  "icon": "User"
}
```

抽屉页不显示在侧栏，也不生成页签。请省略 `showInMenu`、`activeMenu` 和 `keepTab`。工作台按[应用清单](apps.json)和各应用的菜单顺序列出已授权的抽屉页，没有可用页面时隐藏入口。修改菜单后需重新构建主应用。

```ts
const { openDrawer } = window.$wujie!.props;

function showPermissions(username: string) {
  openDrawer({
    appKey: "system",
    path: "/user-permission",
    query: { username },
  });
}
```

在抽屉内调用 `openDrawer` 可以切换到其他抽屉页，`query` 不写入地址栏。全屏时调用 `openPage` 打开普通页，抽屉会恢复默认宽度。

## 应用间通信

`emitEvent` 实时广播，`onEvent` 返回取消监听的方法。最小化的抽屉仍能接收事件，已卸载的页面不会补收。

**用户详情联动权限查询**。在「系统应用 → 用户管理」点击「查看」，再从右侧工作台打开[用户权限查询](system/src/views/user-permission/index.vue)。抽屉自动按当前账号查询。也可以先打开查询并最小化，再查看其他用户，恢复抽屉即可看到对应权限。

[用户详情](system/src/views/user/detail.vue)加载成功后发送账号。查询页挂载时先订阅，再通知详情页发送当前账号，这样两种打开顺序都能同步。

```ts
// 用户详情中，ready 在详情接口返回后变为 true
import { onBeforeUnmount, watch } from "vue";

const { emitEvent, onEvent } = window.$wujie!.props;
function sendUsername() {
  if (ready.value) emitEvent("system:user-viewed", detailInfo.value.username);
}
watch(ready, sendUsername);
onBeforeUnmount(onEvent("system:permission-query-ready", sendUsername));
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

「示例应用 → 外部网站」下的[掘金首页](example/src/views/website/home/index.vue)和[沸点](example/src/views/website/pins/index.vue)是两个独立菜单，可分别授权。按[菜单配置](example/src/menus.json)填写子应用路径，外部地址写在各自页面的 iframe 中。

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

## 列表与表单

`@` 指向当前子应用的 `src`。页面放在 `views`，接口和业务类型放在 `api`，共用选项放在 `constants`，应用内复用的组件放在 `components`。

| 场景 | 参考代码 |
| --- | --- |
| 筛选、分页、查询详情 | [请求写法](../assets/README.md#请求) · [人员接口](example/src/api/person.ts) · [用户列表](example/src/views/list/index.vue) |
| 抽屉编辑、保存、删除确认 | [共享组件](../components/README.md) · [通知列表](system/src/views/notice/index.vue) · [通知表单](system/src/views/notice/detail.vue) |
| 下拉选项、权限树 | [角色筛选](system/src/views/user/index.vue) · [角色表单](system/src/views/role/detail.vue) |
| 数据展示与编辑器 | [图表](example/src/views/echarts/index.vue) · [大屏](example/src/views/big-screen/index.vue) · [Markdown](example/src/views/editor/md/index.vue) · [富文本](example/src/views/editor/rt/index.vue) |

切换页面或参数时会重新创建页面，定时器和手动注册的监听要在卸载时清理。新增菜单后，发布时记得[一起构建主应用](../develop/README.md#构建与发布)。
