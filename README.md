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
| `pnpm run mock:sync` | 停服后给本地快照补齐菜单和缺少的分组，保留已有记录和授权。使用独立文件时沿用相同的 `PBSTAR_MOCK_FILE`。 |
| `pnpm run create` | 新建内部子应用、接入已有外部工程，或为已有首个提交的外部仓库初始化模板。 |
| `pnpm run add` / `pnpm run remove` | 为选定的工作区工程添加或移除依赖。 |

## 子应用接入与发布

- 在 [apps/apps.json](apps/apps.json) 登记名称、图标、分组、端口及生产入口 `proUrl`。子应用提供 `package.json`、继承 `../tsconfig.json` 的 `tsconfig.json`、`src/menus.json` 和对应页面。
- 所有子应用共用 [apps/main.ts](apps/main.ts)，由主应用管理浏览器历史和会话。旧子应用需迁移后与主应用一起发布。外部工程先推送子仓库提交，再推送主仓库的子模块指针。
- 单独构建主应用也需要所有已登记子应用的菜单、页面源码及生产入口。已有检出用 `git submodule update --init` 同步外部应用，再运行 `pnpm install`。菜单变动时同步发布主应用。

## 新增业务页面

1. 在[系统菜单](apps/system/src/menus.json)中加入 `{"key":"system_department","name":"部门管理","url":"/department","icon":"OfficeBuilding"}`。权限键全局唯一，路径在应用内唯一。分组用 `children`，不填路径。
2. 在 `apps/system/src/modules/department/index.vue` 写页面。路径直接对应模块目录，支持多级目录，无需注册路由。运行 `pnpm run check` 校验菜单和页面。
3. 在权限管理中登记菜单，给目标角色授权。Mock 可先用 `pnpm run mock:sync` 补齐菜单。系统应用从 `@/permissions` 引入 `can` 控制按钮显隐，接口鉴权由后端执行。

## 管理页面组件

参考[通知列表](apps/system/src/modules/notice/index.vue)和[详情表单](apps/system/src/modules/notice/detail.vue)。查询、分页和增删改查直接写在业务页面。

| 用途 | 用法 |
| --- | --- |
| 标题和筛选 | 在有明确高度的容器中使用 `class="p-list-page"`。`p-title` 内放新增按钮，`p-search` 内放查询字段。 |
| 表格和分页 | 在 `p-table` 内直接写 `el-table-column`。页面用 `el-pagination` 绑定页码和每页条数，通过 `index-offset` 设置序号偏移。 |
| 详情抽屉 | `p-dialog` 用 `v-model` 控制开关，传入 `title` 和 `mode`（`add`、`edit`、`view`）。用 `save-disabled` 等待详情就绪，监听 `save` 并用 `saving` 显示保存状态。 |
| 字段和图标 | `p-item` 在 `.p-form-fields` 中使用顶部标签，筛选栏使用横向标签。`p-icon` 使用 Element Plus 图标名，如 `PieChart`。 |

灵感来源：[vue-vben-admin](https://github.com/vbenjs/vue-vben-admin)、[Geeker-Admin](https://github.com/HalseySpicy/Geeker-Admin)、[gi-demo](https://github.com/lin-97/gi-demo)、[teek-design-vue3](https://github.com/Kele-Bingtang/teek-design-vue3)。
