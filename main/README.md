# 主应用

[入口](src/main.ts) 注册路由和[请求拦截器](src/session/http.ts)。[工作区](src/views/admin/index.vue) 组合顶栏、侧栏、页签和当前页面。

| 功能 | 入口 |
| --- | --- |
| 登录 `/login` | [表单](src/views/login/index.vue) · [验证码](src/components/login/captcha.vue) · [品牌图片](src/assets/imgs) · [会话](src/session/index.ts) |
| 首页 `/admin/pHome` | [数据概览](src/views/admin/home.vue)与[顶部切换](src/components/header/app-select.vue)共用[应用入口](src/components/header/app-entry.vue) |
| 个人资料 `/admin/pUser` | [资料表单](src/views/admin/user.vue)保存后需重新登录 |
| 导航 | [顶栏](src/components/header/app-header.vue) · [侧栏](src/components/sidebar/side-nav.vue) · [菜单树](src/components/sidebar/menu-tree.vue) · [页签](src/components/tabs/history-tabs.vue) |
| 接口 | [登录、资料和统计](src/api/index.ts) · [我的通知](src/api/notice.ts)供[铃铛](src/components/header/notification-bell.vue)使用 |

## 业务方法与框架回调

[子应用容器](src/views/admin/app.vue)通过 Wujie 的 `props` 下发方法。[通信类型](src/micro/props.ts)区分业务接口 `MicroAppProps` 和框架挂载参数 `MicroAppRuntime`。[env.d.ts](../env.d.ts) 为 `window.$wujie!.props` 提供业务接口类型，见[登录用户与权限](../apps/README.md#登录用户与权限)和[应用间通信](../apps/README.md#应用间通信)。

[子应用公共入口](../apps/main.ts)在每次挂载时取出两个框架回调，加载业务页面前只将业务方法留在 `props` 中。

| 框架回调 | 职责 |
| --- | --- |
| `onReady(open)` | 入口挂载后注册页面加载函数。容器记录该函数，首次进入和后续切页时调用 `open(path, query)` |
| `onUnauthorized(version)` | 子应用收到当前会话的 HTTP 401 时通知主应用，由[会话模块](src/session/index.ts)核对版本后退出 |

[会话存储](src/session/storage.ts)管理 token 和登录版本。主应用和子应用入口分别调用 [bindSession](src/session/http.ts)，发请求时附带 token，收到 HTTP 401 时核对请求发出时的会话，避免旧请求登出新账号。子应用卸载时移除拦截器。

## 页签与事件

- `openPage(options)` 默认使用当前子应用的标识，传入 `appKey` 可跨应用跳转。两种跳转共用[地址生成逻辑](src/navigation/menus.ts)和路由守卫。
- [页签栏](src/components/tabs/history-tabs.vue)按完整地址记录页签。`keepTab: false` 的页面仅在访问期间显示为当前页签，离开后自动移除。浏览器历史保持不变，页签上的关闭按钮仍可手动关闭页面。
- [事件模块](src/micro/events.ts)使用 Wujie 事件总线，在业务事件名前统一添加 `pbstar:`。主应用组件自行取消订阅，容器在换页和卸载时清理子应用的订阅。没有离线队列。
- [通知管理](../apps/system/src/views/notice/index.vue)广播 `system:notice-changed` 后，[铃铛](src/components/header/notification-bell.vue)立即查询未读数。其他浏览器窗口和用户仍通过轮询更新。

主应用组件可在 `<script setup>` 中订阅子应用事件，也可向已挂载的页面广播。例如与[子应用订阅示例](../apps/README.md#实时广播与取消订阅)配合使用。

```ts
import { onBeforeUnmount } from "vue";
import { emitEvent, onEvent } from "@/micro/events";
import { getNoticeUnreadCount } from "@/api/notice";

const stop = onEvent("system:notice-changed", async () => {
  const res = await getNoticeUnreadCount();
  if (res.code === 200) console.log(res.data.count);
});
onBeforeUnmount(stop);

function reportReady(id: number) {
  emitEvent("main:report-ready", id);
}
```

## 页面如何打开

1. [路由表](src/router/index.ts)按应用清单生成路由。主应用和 CLI 共用[应用与菜单配置类型](src/navigation/config.ts)。[导航](src/navigation/apps.ts)索引全部页面，侧栏和应用入口只展示已授权且未设置 `showInMenu: false` 的页面。
2. [路由守卫](src/router/permission.ts)恢复会话、校验权限。缺少 token 或登录版本时返回登录页。无权限或路径未知时显示 [403 或 404](src/views/error.vue)。通过后，将页面标题、`keepTab` 和 `activeMenu` 写入路由元信息，供页签栏和侧栏使用。
3. [子应用容器](src/views/admin/app.vue)通过 Wujie 向[子应用入口](../apps/main.ts)传递路径和参数。`openPage` 由主应用更新地址，刷新、前进和后退都从地址恢复页面。参见[隐藏详情页](../apps/README.md#多级菜单和隐藏页)。

菜单缺失时核对角色授权和菜单配置。页面停在[加载中](src/components/layout/layout-loading.vue)或显示[失败重试](src/components/layout/app-load-error.vue)时，检查网络面板。入口失败查端口和生产地址，页面脚本失败查路径和发布文件。
