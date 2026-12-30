# 更新日志

## v0.6.4 2026-12-30

- `PTable` 集成分页和跨页序号，统一列表查询与刷新逻辑。
- 点击通知可展开全文并标记已读，再次点击收起。
- 优化导航、页签、快捷面板和表单的窄屏布局。

升级时，`PTable` 的 `index-offset` 改用[分页绑定](components/README.md#表格和分页)，`PItem` 的 `view` 改为 `is-view`。

## v0.6.3 2026-12-25

- 主应用、子应用和 CLI 统一从 [`@Papps/manifest`](apps/README.md#应用清单) 导入应用清单及 `AppInfo`、`MenuItem` 类型。应用信息仍在 [apps.json](apps/apps.json) 中维护。
- [Rsbuild 配置](develop/rsbuild.config.ts)和构建依赖移至 `develop`，开发命令、环境变量文件位置和构建产物路径保持不变。
- 精简 TypeScript 配置，Wujie 全局声明仅在子应用中生效。系统应用的权限分组逻辑移至 `src/utils/permission.ts`。

从 v0.6.2 升级时，在仓库根目录运行 `pnpm install`。业务代码如有 `import { apps } from "@Passets/constants/apps"`，请将导入路径改为 `@Papps/manifest`。后端接口和数据库无需调整。

## v0.6.2 2026-12-24

- 新增[快捷面板](apps/README.md#快捷面板)，可与主工作区同时使用，支持拖动、调整大小、全屏和最小化。菜单设置 `isPanel: true` 后，用户可通过悬浮按钮或 `openPanel()` 打开已授权的面板页。
- 新增[用户权限查询](apps/README.md#应用间通信)。在面板中打开查询页后，查看用户详情即可同步查询该用户的权限。新增[外部网站示例](apps/README.md#外部网站)，在主工作区嵌入掘金，在快捷面板中嵌入有道翻译。
- 导航和 [PTitle](components/README.md#图标和标题) 统一使用 `PIcon`，支持全部 Element Plus 图标和远程图片。CLI 支持搜索图标和校验图标配置。
- 子应用加载失败或超过 10 秒未就绪时显示提示，支持重试。修复演示后端按角色筛选用户时的误匹配。

从 v0.6.1 升级时，`PTitle` 的图标改传字符串，例如将 `:icon="User"` 改为 `icon="User"`。Element Plus 按钮的写法不变。使用用户权限查询时，请同步更新[演示后端](backend/README.md)或实现 `POST /system/user/getPermissionList`，并授予 `system_userPermission` 菜单权限。

## v0.6.1 2026-12-23

- 子应用可通过 `getUserInfo()` 读取登录用户，用 `hasPermission(key)` 判断菜单和按钮权限。`openPage({ path, query, appKey })` 支持跨应用跳转。用 `emitEvent` 和 `onEvent` 收发实时消息，见[子应用开发指南](apps/README.md)。
- 菜单用 `showInMenu` 控制入口可见性，`activeMenu` 指定高亮项，`keepTab` 控制离开后是否保留页签。示例应用的用户详情改用临时页签。
- [公共类型](assets/README.md#公共类型)移至 `@Passets/types`。登录失效统一由 HTTP 401 触发。角色选项接口的标识字段改为 `key`。
- 简化列表查询和详情表单。用户列表单独加载角色选项，加载失败可重试。通知变更后更新未读数，标记已读失败时仅提示。
- 创建外部应用时自动提交本地模板并登记子模块。移除 Sass 插件。

从 v0.6.0 升级时，请同步发布主应用和子应用。将 `can(key)` 改为 `hasPermission(key)`、`openPage(path, query)` 改为 `openPage({ path, query })`、`hidden: true` 改为 `showInMenu: false`。自接后端请同步检查 HTTP 401 和角色选项的 `key` 字段。

## v0.6.0 2026-12-20

- 应用清单统一到 `apps/apps.json`。页面放在 `src/views`，菜单放在 `src/menus.json`，支持多级菜单、隐藏页和侧栏高亮。
- 主应用统一管理登录、权限和浏览器历史。移除 Mock 和免登录，改用独立的 Node.js 演示后端。
- 更新登录、首页、应用切换和历史页签。改进翻页、权限树加载和重复保存处理。
- 接口和类型放在 `src/api`，共用选项放在 `src/constants`。请求统一使用 `request.get` 和 `request.post`。
- 共享组件从 `@Pcomponents` 导入。`p-table` 直接接收列，`p-drawer` 和 `p-dialog` 分别用于抽屉和居中弹窗。
- 升级 Rsbuild 至 2.3.10、Sass 插件至 2.1.0。构建主应用时检查全部菜单、页面和生产入口。

### 后续补丁计划

- 检查标记已读失败或与轮询同时发生时，通知列表和未读数是否与服务端一致。
- 区分同一分钟内的多次构建，保留产物与主仓库提交、子模块版本的对应关系。

## v0.5.2 2026-09-09

- 新增通知功能
  - system 应用新增通知管理：发布/编辑/删除通知，支持定向选择接收人
  - 主应用头部新增通知铃铛：10 分钟轮询未读数，弹层查看最近通知并支持单条/全部标记已读
- 请求层支持 `silent` 静默请求，轮询类接口失败不再弹出提示
- 添加外部子应用 out-app（git submodule）
- 升级 fitview 至 1.0.1，大屏页面改用官方 FitViewController 类型

## v0.5.1 2026-08-29

- 迁移请求层至 assets/request，建立类型化 API 层
- 收紧权限与用户信息类型，缓存权限集合
- 共享状态机制定案与收敛
- CLI 支持双清单校验、绝对路径推导与并行类型检查，支持 CI（--apps 参数）与进程监控
- 修复微前端路由守卫重复注册问题
- 全面收紧 TS 类型：消除业务 any、统一 id/groupId 为 number，合并重复的 env.d.ts
- 升级 rsbuild 至 2.2.1

## v0.5.0 2026-08-22

- 全量 TypeScript 化，升级 rsbuild 至 2.x、wujie 至 2.1.0、vue-router 5、pinia 4 等核心依赖
- 新增接口 mock 模块
- 重构统一权限模块
- 应用列表改为前端硬编码并抽为共享常量，删除应用管理模块
- 重构 CLI：升级依赖、兼容 Windows
- 架构精简：移除主题切换/暗黑模式、移动端适配、全屏等功能
- 重做登录页与应用切换，主应用布局与样式升级

## v0.4.0 2025-12-27

- 升级 vue、vue-router、pinia 版本至 3.5.26、4.6.4、3.0.4
- 升级 element-plus 版本至 2.13.0
- 重构 p-item 表单项组件，更简化更自由
- 优化历史记录组件

## v0.3.3 2025-12-24

- 重构 p-dialog 对话框组件，去掉 page 类型

## v0.3.2 2025-12-13

- 统一组件命名规范
- 优化按钮权限模块

## v0.3.1 2025-12-06

- 优化页面切换loading显示
- 优化应用共享状态通信

## v0.3.0 2025-11-30

- 升级 rsbuild 版本至 1.6.10
- 重构 PComponents 组件，减少配置增加插槽降低学习成本提高组件的可定制性
  - 添加 p-button 按钮组件
  - 重构 p-dialog 对话框组件，将 footer 插槽化
  - 重构 p-item 表单项组件，将 Props 的 tipText、rightText 改为插槽 bottom、right
  - 重构 p-table 表格组件，将 Props 的 column 改为插槽 column，移除列设置、导出等功能
  - 重构 p-search 查询组件，移除 Props 的 data、modelValue，将查询参数作为插槽参数传递
  - 移除 p-form 表单组件

## v0.2.4 2025-11-19

- 优化按钮权限模块

## v0.2.3 2025-11-18

- 用 dayjs 替换自定义时间工具函数
- 重构子应用初始化逻辑，提取公共代码到 app-common 模块
- 优化 PComponents 组件导出、导入方式

## v0.2.2 2025-11-16

- 新增导航菜单排序功能
- 移除废弃的代码生成器模块

## v0.2.1 2025-09-27

- 重构外部子应用架构，采用 git-submodule 关联外部子应用仓库
- 优化 tools 模块

## v0.2.0 2025-08-30

- 重构 apps 子应用
  - 新增 pbstar-admin-apps 目录，用于存放外部子应用，外部子应用支持独立 git 仓库
  - 重构路由和菜单，支持子应用切换，按应用加载菜单
  - 重构 cli 脚手架，支持内部、外部子应用的添加
  - 系统应用中新增应用管理模块
  - 添加 jsconfig.json 配置文件，支持类型以及文件别名的引用跳转
  - 调整 rsbuild 配置，支持外部子应用的联动
- 升级 cli 模块 为 tools 模块，支持便捷统一的添加子应用、启动、打包、添加依赖、删除依赖
- 简化 request 模块，去除 base 模块区分，统一使用 url 前缀区分
- 升级 wujie、rsbuild、element plus 等依赖等级
- 优化组件模块，新增响应式双面板组件
- 优化 wujie 子应用的加载逻辑，添加友好的 loading 机制

## v0.1.3 2025-08-12

- 添加 p-icon 图标组件并将项目内图标统一修改为此组件
- 添加 p-iconSelect 图标选择组件
- 添加 iconfont 的引入并集成到 p-icon 组件
- 添加免登录的开发模式
- 调整应用唯一标识为 appKey

## v0.1.2 2025-07-06

- 优化 token 登录以及按钮权限处理逻辑
- 重构表单项 p-item 组件

## v0.1.1 2025-06-29

- 代码生成器升级，支持后端代码和 SQL 脚本生成
- 添加操作日志模块
- 修复已知 bug

## v0.1.0 2025-06-26

- 抽离 server 模块为独立项目 [pbstar-admin-nodejs](https://github.com/pbstar/pbstar-admin-nodejs)
- 修复已知 bug

## v0.0.4 2025-06-14

- 新增按钮权限控制功能
- 优化共享状态通信
- 修复已知 bug

## v0.0.3 2025-06-08

- 添加富文本编辑器、Markdown 编辑器和大屏可视化示例
- 修复全屏状态下布局和样式问题

## v0.0.2 2025-06-05

- 新增个人信息页面
- 优化组件移动端适配样式
- 修复已知 bug

## v0.0.1 2025-06-02

- 发布初始版本
