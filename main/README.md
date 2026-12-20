# 主应用

[入口](src/main.ts) 注册路由和会话失效处理。[工作区](src/views/admin/index.vue) 组合顶栏、侧栏、页签和当前页面。

| 功能 | 入口 |
| --- | --- |
| 登录 `/login` | [表单](src/views/login/index.vue) · [验证码](src/components/login/captcha.vue) · [品牌图片](src/assets/imgs) · [会话](src/session/index.ts) |
| 首页 `/admin/pHome` | [数据概览](src/views/admin/home.vue)与[顶部切换](src/components/header/app-select.vue)共用[应用入口](src/components/header/app-entry.vue) |
| 个人资料 `/admin/pUser` | [资料表单](src/views/admin/user.vue)保存后需重新登录 |
| 导航 | [顶栏](src/components/header/app-header.vue) · [侧栏](src/components/sidebar/side-nav.vue) · [菜单树](src/components/sidebar/menu-tree.vue) · [页签](src/components/tabs/history-tabs.vue) |
| 接口 | [登录、资料和统计](src/api/index.ts) · [我的通知](src/api/notice.ts)供[铃铛](src/components/header/notification-bell.vue)使用 |

## 页面如何打开

1. [路由表](src/router/index.ts)按应用清单生成路由。[导航](src/navigation/apps.ts)索引全部页面，只向侧栏和应用入口提供已授权的可见菜单。
2. [路由守卫](src/router/permission.ts)恢复会话、校验权限。无权限或路径未知时显示 [403 或 404](src/views/error.vue)。页签按完整地址区分，侧栏按 `activeMenu` 或页面路径高亮。
3. [子应用容器](src/views/admin/app.vue)通过 Wujie 向[子应用入口](../apps/main.ts)传递路径和参数。`openPage` 由主应用更新地址，刷新、前进和后退都从地址恢复页面。参见[隐藏详情页](../apps/README.md#多级菜单和隐藏页)。

菜单缺失时核对角色授权和菜单配置。页面停在[加载中](src/components/layout/layout-loading.vue)或显示[失败重试](src/components/layout/app-load-error.vue)时，检查网络面板。入口失败查端口和生产地址，页面脚本失败查路径和发布文件。
