# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

PbstarAdmin：基于 **wujie 微前端 + rsbuild + pnpm monorepo** 的后台管理系统。主应用（`main`）作为容器，动态加载内部子应用（`apps/*`）和外部子应用（git submodule）。

## 常用命令

```bash
git submodule update --init   # 首次拉仓库后，初始化外部子应用
pnpm install                  # 安装依赖
pnpm run dev                  # 交互式选择要启动的应用模块
pnpm run build                # 交互式选择要构建的应用模块
pnpm run create                # 交互式创建新子应用
pnpm run add / remove          # 交互式为指定工程增删依赖
pnpm run check             # 跑 vue-tsc 类型检查
```

没有 ESLint/Prettier 配置，也没有测试框架——改动后主要靠 `check` 和 `dev` 实跑验证。

## 关键架构点

- **子应用清单**：在 [apps/apps.json](apps/apps.json) 维护 appKey、类型、地址、名称、图标和分组。构建、CLI、主应用路由和展示清单均以此为准。[展示模块](assets/constants/apps.ts) 提供分组与扁平视图。新增应用使用 `pnpm run create`，外部应用支持接入已有工程或初始化模板。
- **微前端挂载**：[main/src/views/admin/app.vue](main/src/views/admin/app.vue) 用 wujie 的 `startApp`/`destroyApp` 按路由启停子应用；主/子应用各自持有独立 Pinia 实例（共享结构定义在 `assets/stores/shared.ts`），跨应用状态经 wujie `bus` 事件广播同步。
- **权限模型**（菜单+按钮已合并为统一模型）：各子应用在自己的 `src/constants/menus.ts` 维护硬编码菜单树（`export default`），main 侧的 [main/src/utils/appMenus.ts](main/src/utils/appMenus.ts) 按 `apps.json` 的 appKey 动态 `import()` 聚合，新增子应用无需手动改 main 代码。后端返回逗号分隔的权限 key 字符串；[assets/utils/permission.ts](assets/utils/permission.ts) 的 `hasPermission`/`filterMenuTree` 是唯一判断逻辑，按钮权限用 `v-permission="'key'"` 指令。新增菜单/按钮只需加一条菜单项 + 保证后端权限里有对应 key。
- **路径别名**：`@` 指向当前应用自己的 `src`；`@Pcomponents` 指向根目录 `components/`（共享组件库）；`@Passets` 指向根目录 `assets/`（共享 stores/utils/directives）。
- **请求层**：[assets/request/index.ts](assets/request/index.ts) 是主/子应用共用的 axios 封装（`get`/`post`/`download`），统一处理 token、401 跳转与错误提示；传入 `config: { silent: true }` 可让该请求失败时不弹提示（轮询/探活类接口用，见 [main/src/components/layout/NotificationBell.vue](main/src/components/layout/NotificationBell.vue)）。
- **环境变量**：`.env.development`/`.env.production`（gitignore，本地维护，`.env.example` 是提交的模板），变量统一 `PUBLIC_` 前缀。
