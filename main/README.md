# 主应用 main

[入口](src/main.ts) 安装 Vue、Pinia、路由和会话失效处理。[工作区](src/views/admin/index.vue) 将顶栏、侧栏、页签和当前页面组合在一起。

接口和类型按业务写在同一个文件。登录、个人资料和首页统计从 [@/api](src/api/index.ts) 导入，铃铛从 [@/api/notice](src/api/notice.ts) 导入。

| 页面或功能 | 从哪里改 |
| --- | --- |
| `/login` 登录 | [登录表单](src/views/login/index.vue) 调用 [登录接口](src/api/index.ts)，[会话模块](src/session/index.ts) 保存用户和权限。品牌图片在 [imgs](src/assets/imgs)。 |
| `/admin/pHome` 首页 | [首页](src/views/admin/home.vue) 展示应用和统计。首页、[顶部切换菜单](src/components/more/AppSelect.vue) 都使用 [AppEntry](src/components/more/AppEntry.vue)。 |
| `/admin/pUser` 个人资料 | [资料表单](src/views/admin/user.vue) 保存成功后退出当前会话，用户重新登录。 |
| 导航和页签 | [顶栏](src/components/layout/AppHeader.vue)、[侧栏](src/components/layout/SideNav.vue)、[菜单树](src/components/layout/MenuTree.vue)、[页签](src/components/layout/HistoryTabs.vue) |
| 通知铃铛 | [铃铛](src/components/layout/NotificationBell.vue) 调用[我的通知接口](src/api/notice.ts)。发布和编辑通知见[通知管理](../apps/system/src/views/notice/index.vue)。 |

## 点了菜单，页面怎样打开

1. [路由表](src/router/index.ts) 根据应用清单生成路由。[导航状态](src/navigation/apps.ts) 读取菜单，按当前权限筛选入口。
2. [路由守卫](src/router/permission.ts) 恢复会话并检查地址。已登记但无权限的页面进入 403，未知页面进入 404。
3. [子应用容器](src/views/admin/app.vue) 通过 Wujie 加载应用，把页面路径交给[子应用入口](../apps/main.ts)。同一应用内切页会复用已挂载的应用。浏览器前进、后退也走这条路径。

菜单不见时先核对角色授权和[菜单文件](../apps/README.md)。地址正确却加载失败时，查看网络面板中失败的是应用入口还是页面脚本。前者检查端口或生产地址，后者检查页面路径和发布文件。
