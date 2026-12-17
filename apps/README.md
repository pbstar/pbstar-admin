# 子应用开发

内部和外部子应用共用[启动入口](main.ts)、菜单格式和页面目录。开发时，在主仓库根目录运行 `pnpm run dev --apps system,example`，按需替换应用名，从[主应用](http://localhost:8800)登录。

## 找到要改的页面

菜单路径直接对应 `<应用>/src/modules/<路径>/index.vue`。例如 `/admin/system?system=%2Frole` 中的应用是 `system`，路径是 `/role`，对应 [system/src/modules/role/index.vue](system/src/modules/role/index.vue)。

| 应用 | 页面源码 |
| --- | --- |
| [system 菜单](system/src/menus.json) | [用户管理](system/src/modules/user/index.vue) · [角色管理](system/src/modules/role/index.vue) · [权限管理](system/src/modules/permission/index.vue) · [通知管理](system/src/modules/notice/index.vue) |
| [example 菜单](example/src/menus.json) | [用户列表](example/src/modules/list/index.vue) · [图表](example/src/modules/echarts/index.vue) · [数据大屏](example/src/modules/bigScreen/index.vue) · [Markdown 编辑器](example/src/modules/editorMd/index.vue) · [富文本编辑器](example/src/modules/editorRt/index.vue) |
| out-app | [列表](https://github.com/pbstar/pbstar-admin-out-app/blob/v0.6.x/src/modules/list/index.vue)（静态占位页） |

## 改一个列表

以通知管理为例，筛选、分页和增删改查都写在[列表页](system/src/modules/notice/index.vue)。翻页触发 `initTable`，用 `sequence` 忽略过期响应。

1. 改字段时，先看[数据类型](system/src/modules/notice/types.ts)和[表单](system/src/modules/notice/detail.vue)中的初值、详情回填。
2. 表单就绪后，列表的 `handleSave` 调用 `getFormValue()` 取值，校验后调用[新增或更新接口](system/src/modules/notice/api.ts)，成功后关闭抽屉并刷新列表。
3. 本地联调时同步检查 [Mock 数据](../develop/mock/data/notice.ts)。字段需要在顶栏显示时，再改[铃铛](../main/src/components/layout/NotificationBell.vue)和[我的通知接口](../main/src/api/notice.ts)。

## 新增一个页面

以系统应用的部门管理为例。

1. 在 [system/src/menus.json](system/src/menus.json) 的数组里加入下面的菜单。页面权限键全局唯一，路径在应用内唯一。分组用 `children`，不填路径。
2. 创建 `system/src/modules/department/index.vue`。路径支持多级目录，例如 `/hr/department` 对应 `src/modules/hr/department/index.vue`。保存后在主仓库根目录运行 `pnpm run check`。
3. 在权限管理里登记菜单并给目标角色授权，重新登录验证。使用 Mock 时可先停服运行 `pnpm run mock:sync` 补齐本地菜单。

```json
{"key":"system_department","name":"部门管理","url":"/department","icon":"OfficeBuilding"}
```

## 新增或发布一个应用

- 在根目录运行 `pnpm run create`。已有工程需要 `package.json`、继承 `../tsconfig.json` 的 `tsconfig.json`、`src/menus.json` 和对应页面。名称、图标、分组、开发端口和生产入口 `proUrl` 在 [apps.json](apps.json) 维护。
- 内部应用的代码随主仓库提交。外部应用通过 Git 子模块管理，先推送独立仓库，再提交主仓库的子模块指针。拉取后运行 `git submodule update --init` 和 `pnpm install`。
- 主应用打包菜单，子应用打包页面。菜单变动时同步发布主应用。单独构建主应用也需要所有登记应用的菜单、页面源码和生产地址。
