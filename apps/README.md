# 子应用接入

[应用清单](apps.json) 决定有哪些应用，[各应用的菜单](system/src/menus.json) 决定能打开哪些页面。[共用入口](main.ts) 负责挂载 Vue、安装 Element Plus 和加载页面。

## 从一个地址找到页面

打开 `/admin/system?system=%2Frole` 时，主应用先找到 `system`，再把参数解码成 `/role`。通过菜单权限检查后，子应用加载 [system/src/modules/role/index.vue](system/src/modules/role/index.vue)。页签和前进后退由[主应用](../main/README.md)管理。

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
- 单独构建主应用也需要所有登记应用的菜单、页面源码和生产地址。外部仓库先推送，再提交主仓库里的子模块指针。拉取后运行 `git submodule update --init` 和 `pnpm install`。
- 主应用打包菜单，子应用打包页面。改菜单要同步发布主应用。旧版子应用迁移到共用入口时，主、子应用一起发布。
