# 子应用开发

所有子应用共用[启动入口](main.ts)和菜单格式。按[快速开始](../README.md#快速开始)连接后端，运行 `pnpm run dev --apps system,example` 启动主应用和指定子应用。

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

通知列表监听页码和每页条数，调用 `initTable` 查询，用 `sequence` 忽略过期响应。表单加载完成后，列表在 `handleSave` 中调用 `getFormValue()`，校验并提交。保存成功后关闭抽屉、刷新列表。布局见[共享组件](../components/README.md)。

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

[示例菜单](example/src/menus.json)用 `children` 嵌套分组。分组不填路径，没有可见子项时自动隐藏。

- `hidden: true` 隐藏侧栏和应用入口中的页面，访问时仍校验该页的 `key`。
- `activeMenu` 指定本应用内要高亮的可见页面，不授予权限。两个字段只用于页面。

[用户列表](example/src/views/list/index.vue)调用 `window.$wujie!.props.openPage("/list/detail", { id: row.id })` 打开[用户详情](example/src/views/list/detail/index.vue)。详情页通过 `defineProps<{ query?: PageQuery }>()` 接收参数，需要 `example_list_detail` 权限。地址中 `example` 保留给页面路径，如 `/admin/example?example=%2Flist%2Fdetail&id=1`。

## 创建和发布应用

运行 `pnpm run create`。内部和外部应用共用模板。[apps.json](apps.json) 登记标识、名称、图标、端口和生产入口 `proUrl`。首页和顶栏按清单顺序展示有权限的应用。

CLI 通过 [.gitmodules](../.gitmodules) 的 `path = apps/<appKey>` 识别外部应用。创建外部应用前，请配置好 Git 提交身份。

1. 提供 Git 地址。仓库须无提交，或默认分支为空、仅有一个 README。CLI 保留 README，遇到其他内容会终止。
2. CLI 在子仓库本地提交模板，自动登记子模块，在主仓库暂存 `.gitmodules` 和子模块指针。CLI 不提交主仓库，也不推送。
3. 先运行 `git -C apps/<应用标识> push -u origin HEAD` 推送子应用，再将 `apps/apps.json` 与已暂存的子模块变更一起提交到主仓库。

发布前填写 `proUrl`。主应用打包菜单，子应用打包页面，菜单变更时同步发布主应用。
