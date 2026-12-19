# 主应用 main

[入口](src/main.ts) 安装 Vue、Pinia、路由和会话失效处理。[工作区](src/views/admin/index.vue) 将顶栏、侧栏、页签和当前页面组合在一起。

接口和类型按业务写在同一个文件。登录、个人资料和首页统计从 [@/api](src/api/index.ts) 导入，铃铛从 [@/api/notice](src/api/notice.ts) 导入。

| 页面或功能 | 从哪里改 |
| --- | --- |
| `/login` 登录 | [登录表单](src/views/login/index.vue) 调用 [登录接口](src/api/index.ts)，[会话模块](src/session/index.ts) 保存用户和权限。[验证码](src/components/login/captcha.vue)随表单加载，品牌图片在 [imgs](src/assets/imgs)。 |
| `/admin/pHome` 首页 | [首页](src/views/admin/home.vue) 展示应用和统计。首页、[顶部切换菜单](src/components/header/app-select.vue) 都使用 [AppEntry](src/components/header/app-entry.vue)。 |
| `/admin/pUser` 个人资料 | [资料表单](src/views/admin/user.vue) 保存成功后退出当前会话，用户重新登录。 |
| 导航和页签 | [顶栏](src/components/header/app-header.vue)、[侧栏](src/components/sidebar/side-nav.vue)、[菜单树](src/components/sidebar/menu-tree.vue)、[页签](src/components/tabs/history-tabs.vue) |
| 通知铃铛 | [铃铛](src/components/header/notification-bell.vue) 调用[我的通知接口](src/api/notice.ts)。发布和编辑通知见[通知管理](../apps/system/src/views/notice/index.vue)。 |

403、404 共用[错误页](src/views/error.vue)。启动和子应用加载使用[加载提示](src/components/layout/layout-loading.vue)和[失败重试](src/components/layout/app-load-error.vue)。

## 点了菜单，页面怎样打开

1. [路由表](src/router/index.ts) 根据应用清单生成路由。[导航状态](src/navigation/apps.ts) 从完整菜单匹配页面，侧栏和应用入口只展示有权限且未隐藏的页面。
2. [路由守卫](src/router/permission.ts) 恢复会话，按页面权限键鉴权。无权限进入 403，未知页面进入 404。页签按完整地址区分，侧栏按 `activeMenu` 或页面路径高亮。
3. [子应用容器](src/views/admin/app.vue) 通过 Wujie 把路径和业务参数交给[子应用入口](../apps/main.ts)。子应用调用 `openPage` 时由主应用更新地址，刷新、前进和后退都从地址恢复页面。参见[隐藏详情页示例](../apps/README.md#多级菜单和隐藏页)。

菜单不见时先核对角色授权和[菜单文件](../apps/README.md)。地址正确却加载失败时，查看网络面板中失败的是应用入口还是页面脚本。前者检查端口或生产地址，后者检查页面路径和发布文件。
