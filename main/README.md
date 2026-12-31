# 主应用联调排查

从 [localhost:8800](http://localhost:8800) 登录后进入子应用。直接访问子应用端口不会显示业务页面。

| 遇到的问题 | 先检查什么 |
| --- | --- |
| 找不到应用或菜单 | 在[应用清单](../apps/apps.json)核对 `appKey`，再检查角色授权。用户至少能看到该应用的一个侧栏菜单，应用才会出现在切换列表中 |
| 详情页未选中列表菜单或页签 | 检查 [`activeMenu`](../apps/README.md#菜单与页签) 是否填写了列表页的 `url`，并确认用户有列表权限 |
| 快捷面板缺少页面或悬浮按钮 | 核对 [`isPanel: true`](../apps/README.md#快捷面板) 和面板页权限。没有可用页面时隐藏按钮 |
| 打开页面提示 403 | 核对目标页面自己的 `key`。列表与详情分别授权，修改权限后重新登录 |
| 打开页面提示 404 | 核对 `openPage` 的 `appKey` 和 `path`。路径须与目标页面的 `url` 一致，面板页改用 `openPanel` |
| 页面加载失败或超时 | 确认[启动命令](../develop/README.md)包含目标应用，端口未被占用，`src/views/<路径>/index.vue` 存在。线上检查 `proUrl`，修复后点击「重试」 |
| 修改后看不到变化 | 子应用未开启热更新，编译后手动刷新。线上核对[构建与发布范围](../develop/README.md#构建与发布) |
| 侧栏默认收起 | 进入工作区时，窗口宽度不超过 900px 则收起[侧栏](src/components/sidebar/side-nav.vue)。之后用底部按钮切换 |
| 通知正文只显示两行 | 点击[通知](src/components/header/notification-bell.vue)展开全文并标记已读，再次点击收起 |
| 登录或接口请求失败 | 核对[后端地址和代理](../backend/README.md)，演示后端重启后需要重新登录 |
