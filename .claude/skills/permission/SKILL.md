---
name: permission
description: 项目统一权限模型（菜单/按钮合并为 MenuItem，key 为权限标识）的用法，新增菜单/按钮/页面权限
---

# 权限模型

菜单与按钮共用权限 key。后端返回逗号分隔的 key 或 `all`，判断逻辑统一在 [hasPermission 和 filterMenuTree](../../../assets/utils/permission.ts)。

- 新增页面时，在子应用的 `src/constants/menus.ts` 中登记路由、名称和权限 key，并给目标角色分配该 key。[菜单示例](../../../apps/example/src/constants/menus.ts)
- 分组可以省略 key。过滤后仍有可见子项的分组会保留，有可见菜单的应用会显示在首页和应用切换器中。[应用清单](../../../main/src/stores/apps.ts)
- 按钮使用 `v-permission="'user_add'"` 一类的权限指令。[指令实现](../../../assets/directives/permission.ts)
