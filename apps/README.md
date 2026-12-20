# 子应用开发

所有子应用共用[启动入口](main.ts)、菜单格式和页面目录。先按[快速开始](../README.md#快速开始)连接后端，再在主仓库根目录运行 `pnpm run dev --apps system,example`，按需替换应用名，从[主应用](http://localhost:8800)登录。

## 代码放在哪里

主应用和各子应用的 `@` 都指向当前应用的 `src`。目录按需创建，静态页只需 `views` 和菜单。

| 修改内容 | 文件举例 |
| --- | --- |
| 接口、请求参数和返回类型 | [api/user.ts](system/src/api/user.ts) · [api/role.ts](system/src/api/role.ts) · [api/permission.ts](system/src/api/permission.ts) · [api/notice.ts](system/src/api/notice.ts) · [api/person.ts](example/src/api/person.ts) |
| 页面、增删改查和分页 | [views/notice/index.vue](system/src/views/notice/index.vue) · [views/notice/detail.vue](system/src/views/notice/detail.vue) |
| 列表和表单共用的选项 | [constants/notice.ts](system/src/constants/notice.ts) · [constants/permission.ts](system/src/constants/permission.ts) · [constants/person.ts](example/src/constants/person.ts) |
| 应用内复用的组件 | [components/charts/chart.vue](example/src/components/charts/chart.vue) |

组件在使用它的 Vue 文件里按需导入。例如从 `element-plus` 导入 `ElInput` 和 `vLoading`，从 `@Pcomponents` 导入 `PItem`。中文语言和样式由入口统一设置。目录和文件名用小写连字符：共享组件放在 `组件名/index.vue`，主应用和子应用的组件按分类放在 `大分类/组件名.vue`。JS 中的组件名用大驼峰；模板中 `el-`、`p-` 开头的组件用小写连字符，其他组件用大驼峰；其他变量和函数用小驼峰。

跨页面使用接口时，直接从对应业务文件导入。例如通知表单从用户接口获取接收人。

```ts
import { getAllUsers, type UserOption } from "@/api/user";
```

## 找到要改的页面

菜单路径直接对应 `<应用>/src/views/<路径>/index.vue`。例如 `/admin/system?system=%2Frole` 中的应用是 `system`，路径是 `/role`，对应 [system/src/views/role/index.vue](system/src/views/role/index.vue)。

| 应用 | 页面源码 |
| --- | --- |
| [system 菜单](system/src/menus.json) | [用户管理](system/src/views/user/index.vue) · [角色管理](system/src/views/role/index.vue) · [权限管理](system/src/views/permission/index.vue) · [通知管理](system/src/views/notice/index.vue) |
| [example 菜单](example/src/menus.json) | [用户列表](example/src/views/list/index.vue) · [用户详情](example/src/views/list/detail/index.vue) · [图表](example/src/views/echarts/index.vue) · [数据大屏](example/src/views/big-screen/index.vue) · [Markdown 编辑器](example/src/views/editor/md/index.vue) · [富文本编辑器](example/src/views/editor/rt/index.vue) |
| out-app | [列表](https://github.com/pbstar/pbstar-admin-out-app/blob/v0.6.x/src/views/list/index.vue)（与 CLI 模板相同的空列表） |

## 改一个列表

以通知管理为例，筛选、分页和增删改查都写在[列表页](system/src/views/notice/index.vue)。页面监听页码和每页条数触发 `initTable`，用 `sequence` 忽略过期响应。

1. 改字段时，先看[通知接口和类型](system/src/api/notice.ts)，再看[表单](system/src/views/notice/detail.vue)中的初值和详情回填。
2. 列表通过 `detailTitles` 指定各操作的标题，在 `#footer` 里设置按钮和保存状态。表单就绪后，`handleSave` 调用 `getFormValue()` 取值，校验后提交，成功后关闭抽屉并刷新列表。
3. 本地联调时核对后端返回的字段。字段需要在顶栏显示时，再改[铃铛](../main/src/components/header/notification-bell.vue)和[我的通知接口](../main/src/api/notice.ts)。

## 新增一个页面

以系统应用的部门管理为例。

1. 在 [system/src/menus.json](system/src/menus.json) 的数组里加入下面的菜单。页面权限键全局唯一，路径在应用内唯一。分组用 `children`，不填路径。
2. 创建 `system/src/views/department/index.vue`。路径支持多级目录，例如 `/hr/department` 对应 `src/views/hr/department/index.vue`。保存后在主仓库根目录运行 `pnpm run check`。
3. 在权限管理里选择对应应用，创建或选择分组，登记与菜单 `key` 一致的权限，再给目标角色授权并重新登录。

```json
{
  "key": "system_department",
  "name": "部门管理",
  "url": "/department",
  "icon": "OfficeBuilding"
}
```

应用和菜单的 `icon` 填[导航图标清单](../main/src/navigation/icons.ts)里的名称。新增图标时在该文件导入并加入 `navIcons`，创建应用的 CLI 自动同步选项。菜单省略 `icon` 时不显示图标，未识别的名称显示 `Grid`。

## 多级菜单和隐藏页

[示例应用](example/src/menus.json)用 `children` 把图表和数据大屏放在「数据展示」下。分组可以嵌套，不影响页面路径。没有可见子项的分组会自动隐藏。

「用户列表」的「查看」打开独立详情页。两个页面都登记在同一份 `menus.json` 中。

```json
[
  { "key": "example_list", "name": "用户列表", "url": "/list" },
  {
    "key": "example_list_detail",
    "name": "用户详情",
    "url": "/list/detail",
    "hidden": true,
    "activeMenu": "/list"
  }
]
```

- `hidden: true` 从侧栏和应用入口隐藏页面，仍按自己的 `key` 鉴权。需要查看详情的角色应有 `example_list_detail` 权限。
- `activeMenu` 指向本应用内要高亮的可见页面。它只控制高亮，不授予权限。这两个字段都写在页面上。
- [列表页](example/src/views/list/index.vue)通过 `window.$wujie!.props.openPage("/list/detail", { id: row.id })` 跳转。[详情页](example/src/views/list/detail/index.vue)用 `defineProps<{ query?: PageQuery }>()` 接收参数。地址如 `/admin/example?example=%2Flist%2Fdetail&id=1`，其中 `example` 是应用保留的路径参数。

## 新增或发布一个应用

- 在根目录运行 `pnpm run create`，选择内部应用或外部应用。两者使用同一份模板。
- 外部应用先填写 Git 地址。仓库可以没有提交，或默认分支为空、仅含一个 README 文件。CLI 保留原 README，遇到其他内容会终止创建。
- [apps.json](apps.json) 维护应用标识、名称、图标、端口和生产入口 `proUrl`。首页和顶栏按清单顺序展示有权限的应用。CLI 按 [.gitmodules](../.gitmodules) 的 `path = apps/<appKey>` 识别外部应用。
- CLI 只生成文件并更新工作区的 `apps.json` 和 `.gitmodules`，不自动暂存、提交或推送。先在外部仓库手动提交并推送模板，再回主仓库按提示运行 `git submodule add -- <仓库地址> apps/<应用标识>`，确认子模块指针后与应用清单一起提交。
- 主应用打包菜单，子应用打包页面，菜单变动时同步发布主应用。
