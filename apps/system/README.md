# 系统应用 system

从[菜单](src/menus.json)找到页面。每个目录里的 `index.vue` 管列表、操作和保存，`detail.vue` 管表单和详情回填，`api.ts` 定义请求，`types.ts` 定义数据结构。改一列通常只需改列表。

| 页面 | 列表与表单 | 接口和关联数据 |
| --- | --- | --- |
| 用户管理 `/user` | [列表](src/modules/user/index.vue) · [表单](src/modules/user/detail.vue) | [用户接口](src/modules/user/api.ts)。列表把角色选项传给表单。 |
| 角色管理 `/role` | [列表](src/modules/role/index.vue) · [表单](src/modules/role/detail.vue) | [角色接口](src/modules/role/api.ts)。表单同时读取权限列表，供角色授权。 |
| 权限管理 `/permission` | [权限树](src/modules/permission/index.vue) · [表单](src/modules/permission/detail.vue) | [权限接口](src/modules/permission/api.ts)。按应用筛选，`permissionRows` 用 `groupId` 组树。 |
| 通知管理 `/notice` | [列表](src/modules/notice/index.vue) · [表单](src/modules/notice/detail.vue) | [通知接口](src/modules/notice/api.ts)。接收人来自用户接口，类型和标签在 [constants.ts](src/modules/notice/constants.ts)。 |

## 跟一次通知保存

1. 列表的 `handleEdit` 记录行 ID 和编辑模式，打开抽屉。表单读取接收人和通知详情，就绪后通过 `ready` 允许保存。
2. 列表的 `handleSave` 用 `getFormValue()` 取值，检查标题和接收人，调用 `createNotice` 或 `updateNotice`。成功后关闭当前抽屉并调用 `initTable` 刷新列表。
3. 新增字段时同步检查[数据类型](src/modules/notice/types.ts)、表单初值、详情回填和[开发数据](../../develop/mock/data/notice.ts)。需要在铃铛展示时，再改[主应用的通知接口](../../main/src/api/notice.ts)和[铃铛](../../main/src/components/layout/NotificationBell.vue)。

用户、角色和通知的分页都在各自页面中。搜索回到第一页，翻页由 `el-pagination` 的 `change` 触发查询。`sequence` 只接受最近一次查询的结果，避免旧数据覆盖新页。

[权限工具](src/permissions.ts) 的 `can("user_add")` 用于控制按钮可见性。接口授权仍由后端检查。
