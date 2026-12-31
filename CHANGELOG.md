# 更新日志

## v0.6.5 2026-12-31

- 详情页沿用所属菜单的高亮和页签，个人资料不再加入历史页签。
- 公共请求层从 Axios 改用原生 Fetch。演示后端除 `POST /main/login` 外，所有接口均需登录。
- 修复示例用户列表按年龄、性别和健康状态筛选时的误匹配。
- 升级 Vue、Element Plus、Wujie 和 Rsbuild 等依赖。

**升级提示** Node.js 需满足 `^22.13.0 || >=24.0.0`。将 `p-list-page` 替换为 `p-page`。移除菜单配置中的 `showInMenu` 和 `keepTab`，将详情页的 [`activeMenu`](apps/README.md#菜单与页签) 设为所属菜单的 `url`。

## v0.6.4 2026-12-30

- `PTable` 支持分页和跨页序号，统一列表查询与刷新方式。
- 点击通知可展开全文并标记已读，再次点击收起。
- 改进导航、页签、快捷面板和表单的窄屏布局。

**升级提示** `PTable` 的 `index-offset` 改用[分页绑定](components/README.md#表格和分页)，`PItem` 的 `view` 改为 `is-view`。

## v0.6.3 2026-12-25

- 应用清单和 `AppInfo`、`MenuItem` 类型统一从 [`@Papps/manifest`](apps/README.md#应用清单) 导入。
- [Rsbuild 配置](develop/rsbuild.config.ts)和构建依赖移至 `develop`，开发命令和构建产物路径不变。

**升级提示** 在根目录运行 `pnpm install`，将 `@Passets/constants/apps` 的导入路径替换为 `@Papps/manifest`。

## v0.6.2 2026-12-24

- 新增[快捷面板](apps/README.md#快捷面板)，可在查看用户详情时[同步查询权限](apps/README.md#应用间通信)。提供[外部网站嵌入示例](apps/README.md#外部网站)。
- 导航和 [PTitle](components/README.md#图标和标题) 支持 Element Plus 图标名和远程图片。
- 子应用加载失败或超时后可重试。
- 修复演示后端按角色筛选用户时的误匹配。

**升级提示** 将 `PTitle` 的 `:icon="User"` 改为 `icon="User"`。启用权限查询需更新[演示后端](backend/README.md)或实现 `POST /system/user/getPermissionList`，并授予 `system_userPermission` 菜单权限。

## v0.6.1 2026-12-23

- 子应用支持获取当前用户、检查权限、跨应用跳转和[实时通信](apps/README.md#应用间通信)。
- 菜单新增 `showInMenu`、`activeMenu` 和 `keepTab`，分别控制菜单可见性、高亮和页签保留。
- [公共类型](assets/README.md#公共类型)移至 `@Passets/types`。移除 Sass 插件。
- 创建外部应用时自动提交本地模板并登记子模块。

**从 v0.6.0 升级到 v0.6.1** 同步发布主应用和子应用。将 `can(key)` 改为 `hasPermission(key)`、`openPage(path, query)` 改为 `openPage({ path, query })`、`hidden: true` 改为 `showInMenu: false`。登录失效时后端应返回 HTTP 401，角色选项的标识字段改为 `key`。

## v0.6.0 2026-12-20

- 应用清单统一到 `apps/apps.json`，页面放在 `src/views`，菜单放在 `src/menus.json`。支持多级菜单、隐藏页和侧栏高亮。
- 主应用统一管理登录、权限和浏览器历史。移除 Mock 和免登录，提供独立的 Node.js 演示后端。
- 请求统一使用 `request.get` 和 `request.post`。共享组件从 `@Pcomponents` 导入，`PTable` 直接接收列，抽屉和弹窗分别使用 `PDrawer` 和 `PDialog`。
- 升级 Rsbuild 至 2.3.10、Sass 插件至 2.1.0。构建主应用时检查全部菜单、页面和生产入口。

## v0.5.2 2026-09-09

- 系统应用支持向指定用户发布通知。主应用每 10 分钟刷新未读数，可查看最近通知并逐条或全部标记已读。
- 轮询接口可用 `silent` 关闭错误提示。
- 新增外部子应用 `out-app`。升级 fitview 至 1.0.1，大屏页面改用官方 `FitViewController` 类型。

## v0.5.1 2026-08-29

- 请求层迁至 `assets/request`。补全接口、权限和用户信息类型，将 `id` 和 `groupId` 统一为 `number`。
- CLI 支持清单校验、并行类型检查和进程监控。持续集成环境可用 `--apps` 指定应用。
- 修复路由守卫重复注册问题。升级 Rsbuild 至 2.2.1。

## v0.5.0 2026-08-22

- 全面采用 TypeScript，升级至 Rsbuild 2.x、Wujie 2.1.0、Vue Router 5 和 Pinia 4。
- 新增 Mock 接口，统一权限管理。应用列表改由前端配置，移除应用管理模块。
- 更新登录页、应用切换和主应用布局。移除主题切换、暗黑模式、移动端适配和全屏功能。
- CLI 支持 Windows。

## v0.4.0 2025-12-27

- 简化 `PItem` 配置，改进历史记录组件。
- 升级至 Vue 3.5.26、Vue Router 4.6.4、Pinia 3.0.4 和 Element Plus 2.13.0。

## v0.3.3 2025-12-24

- `PDialog` 移除 `page` 类型。

## v0.3.2 2025-12-13

- 统一组件命名，改进按钮权限控制。

## v0.3.1 2025-12-06

- 改进页面切换时的加载提示和应用间共享状态通信。

## v0.3.0 2025-11-30

- 新增 `PButton`，移除 `PForm`。`PDialog` 的页脚改用 `footer` 插槽。
- `PItem` 的 `tipText`、`rightText` 属性改为 `bottom`、`right` 插槽。
- `PTable` 的 `column` 属性改为同名插槽，移除列设置和导出功能。
- `PSearch` 移除 `data`、`modelValue` 属性，查询参数改为通过插槽传递。
- 升级 Rsbuild 至 1.6.10。

## v0.2.4 2025-11-19

- 改进按钮权限控制。

## v0.2.3 2025-11-18

- 子应用初始化代码抽取到 `app-common`，调整共享组件的导入和导出方式。
- 使用 Day.js 处理时间。

## v0.2.2 2025-11-16

- 导航菜单支持排序，移除旧代码生成器。

## v0.2.1 2025-09-27

- 通过 Git 子模块关联外部子应用仓库。

## v0.2.0 2025-08-30

- 新增应用管理和应用切换，按应用加载菜单。外部子应用放在 `pbstar-admin-apps` 下，可使用独立 Git 仓库。
- CLI 迁至 `tools`，支持创建内部和外部子应用、启动、构建和管理依赖。
- 请求改用 URL 前缀区分服务。新增 `jsconfig.json`，支持文件别名跳转。
- 新增响应式双面板和子应用加载提示。升级 Wujie、Rsbuild 和 Element Plus，支持外部子应用联调。

## v0.1.3 2025-08-12

- 新增 `PIcon` 和 `PIconSelect`，支持 iconfont 图标。
- 新增开发环境免登录功能，应用唯一标识改为 `appKey`。

## v0.1.2 2025-07-06

- 改进令牌登录和按钮权限控制，重构 `PItem` 表单项。

## v0.1.1 2025-06-29

- 代码生成器支持生成后端代码和 SQL 脚本。新增操作日志。

## v0.1.0 2025-06-26

- 后端独立为 [pbstar-admin-nodejs](https://github.com/pbstar/pbstar-admin-nodejs) 项目。

## v0.0.4 2025-06-14

- 新增按钮权限控制，改进共享状态通信。

## v0.0.3 2025-06-08

- 新增富文本编辑器、Markdown 编辑器和大屏可视化示例。
- 修复全屏布局和样式问题。

## v0.0.2 2025-06-05

- 新增个人信息页面，改进移动端布局。

## v0.0.1 2025-06-02

- 发布初始版本。
