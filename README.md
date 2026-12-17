# PbstarAdmin 微后台

基于 Vue 3、TypeScript 和 Element Plus 的微前端后台。主应用提供登录、权限导航和页签，通过 Wujie 加载系统管理、示例及外部子应用。工程使用 pnpm 工作区和 Rsbuild。

[官方文档](http://pbstar-admin-docs.pbstar.cn/) · [在线演示](http://pbstar-admin.pbstar.cn/) · [更新日志](CHANGELOG.md) · 作者微信 P24612582

## 快速开始

需要 Node.js ≥ 20.19 和 pnpm ≥ 9.15。首次检出时同步外部子模块：

```bash
git clone --recurse-submodules https://github.com/pbstar/pbstar-admin.git
cd pbstar-admin
pnpm install
cp .env.example .env.development
```

本地演示可在 `.env.development` 中设置 `PUBLIC_MOCK=T`，然后运行 `pnpm run dev --apps all`，从主应用 [localhost:8800](http://localhost:8800) 进入。开发 mock 由主应用统一提供，数据保存在 `develop/.mock-data.json`。停服后移走该文件可恢复种子数据，`PBSTAR_MOCK_FILE` 可指定独立数据文件。连接后端时设置 `PUBLIC_MOCK=F` 和 `PUBLIC_API_BASE_URL`。

| 命令 | 用途 |
| --- | --- |
| `pnpm run dev` / `pnpm run build` | 交互选择应用。传 `--apps system,example` 指定目标，传 `--apps all` 选择全部。 |
| `pnpm run check` | 校验应用、菜单和 Mock 权限。检查主应用、构建配置、开发工具、已检出子应用及临时生成的模板。 |
| `pnpm test` | 运行配置和权限单元测试。 |
| `pnpm run test:browser` | 使用已安装的 Chrome 回归。先用独立的 `PBSTAR_MOCK_FILE`、`PUBLIC_MOCK=T`、`PUBLIC_FREE_LOGIN=F` 启动全部应用。 |
| `pnpm run mock:sync` | 停服后给本地快照补齐菜单和缺少的分组，保留已有记录和授权。使用独立文件时沿用相同的 `PBSTAR_MOCK_FILE`。 |
| `pnpm run create` | 新建内部子应用、接入已有外部工程，或为已有首个提交的外部仓库初始化模板。 |
| `pnpm run add` / `pnpm run remove` | 为选定的工作区工程添加或移除依赖。 |

## 子应用接入与发布

- 名称、图标、分组、端口及生产入口 `proUrl` 统一维护在 [apps/apps.json](apps/apps.json)。接入已有工程需提供 `package.json`、`tsconfig.json`、`src/main.ts` 和默认导出菜单树的 `src/constants/menus.ts`。
- 创建后运行 `pnpm install`，再给目标角色配置菜单权限。使用外部模板时，先在子仓库提交模板，再在主仓库提交子模块指针。
- 单独构建主应用也需要所有已登记子应用的菜单源码及生产入口。已有检出可用 `git submodule update --init` 同步外部应用。菜单有改动时同步发布主应用。

## 新增业务页面

以系统应用的部门管理为例，先在 `src/modules/department/` 编写 `index.vue`，按需添加 `detail.vue`、`api.ts` 和 `types.ts`。筛选、分页、请求和增删改查直接写在页面里。

1. 在 [菜单数组](apps/system/src/constants/menus.ts) 添加 `{ key: "system_department", name: "部门管理", url: "/department" }`。菜单使用静态字面量，路径在应用内唯一，权限键全局唯一。纯分组用 `children`，不填路径。
2. 在 [子应用入口](apps/system/src/main.ts) 的页面映射中添加 `system_department: () => import("@/modules/department/index.vue")`。运行 `pnpm run check` 核对映射。
3. 在权限管理中登记菜单并给目标角色授权。Mock 可先用 `pnpm run mock:sync` 补齐菜单。真实接口的权限校验由后端执行。

默认入口负责挂载、路由和 404。需要自定义根组件或路由时，仍可使用 `createMicroApp` 和 `useMicroApp`，现有外部应用无需改入口。

## 管理页面组件

`@Pcomponents` 提供共享组件，`@Passets` 提供请求、状态、权限和样式。新列表可参考[通知管理](apps/system/src/modules/notice/index.vue)及其[详情表单](apps/system/src/modules/notice/detail.vue)。

| 用途 | 用法 |
| --- | --- |
| 标题和筛选 | 在有可用高度的容器中用 `class="p-list-page"` 布局，`p-title` 默认插槽放新增按钮，`p-search` 内放查询字段。 |
| 表格和分页 | `p-table` 用 `#column` 定义列，内部滚动。页面直接使用 `el-pagination`，监听页码和每页条数，按需传入表格序号偏移 `index-offset`。 |
| 详情抽屉 | `p-dialog` 设置 `type="drawer"`、`title` 和 `mode`（`add`、`edit`、`view`）。用 `save-disabled` 等待详情就绪，`saving` 显示保存中。页面监听 `save`，成功后关闭，也可用 `#footer` 自定义操作。 |
| 字段 | `class="p-form-fields"` 内的 `p-item` 使用顶部标签，筛选栏使用横向标签。 |

灵感来源：[vue-vben-admin](https://github.com/vbenjs/vue-vben-admin)、[Geeker-Admin](https://github.com/HalseySpicy/Geeker-Admin)、[gi-demo](https://github.com/lin-97/gi-demo)、[teek-design-vue3](https://github.com/Kele-Bingtang/teek-design-vue3)。
