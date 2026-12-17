# PbstarAdmin 微后台

基于 Vue 3、TypeScript 和 Element Plus 的微前端后台。主应用提供登录、权限导航和页签，通过 Wujie 加载系统管理、示例及外部子应用。工程使用 pnpm 工作区和 Rsbuild。

[官方文档](http://pbstar-admin-docs.pbstar.cn/) · [在线演示](http://pbstar-admin.pbstar.cn/) · [更新日志](CHANGELOG.md) · 作者微信 P24612582

## 要改什么，先看哪里

第一次接手，建议先看[通知管理的保存流程](apps/system/README.md)，再看[主应用如何打开页面](main/README.md)。只改业务时，从对应页面的 `index.vue` 开始即可。

| 想做的事 | 工程说明 |
| --- | --- |
| 改登录、首页、顶栏、侧栏、页签或排查路由 | [main · 主应用](main/README.md) |
| 新增子应用、菜单或页面，了解 URL 如何映射到文件 | [apps · 子应用接入](apps/README.md) |
| 改用户、角色、权限或通知 | [apps/system · 系统应用](apps/system/README.md) |
| 找列表、图表、大屏或编辑器示例 | [apps/example · 示例应用](apps/example/README.md) |
| 维护独立仓库中的页面 | [apps/out-app · 外部应用](https://github.com/pbstar/pbstar-admin-out-app/blob/ea2e60fe7cbe4e47c375402342ed3294ad1f1853/README.md) |
| 调整搜索栏、表格、表单或抽屉 | [components · 共享组件](components/README.md) |
| 改接口请求、会话处理或全局样式 | [assets · 请求与样式](assets/README.md) |
| 加 Mock 接口、改脚手架或排查构建 | [develop · 开发工具](develop/README.md) |

## 快速开始

需要 Node.js ≥ 20.19 和 pnpm ≥ 9.15。首次检出时一并拉取外部子模块。

```bash
git clone --recurse-submodules https://github.com/pbstar/pbstar-admin.git
cd pbstar-admin
pnpm install
cp .env.example .env.development
```

在 `.env.development` 中设置 `PUBLIC_MOCK=T`，运行 `pnpm run dev --apps all`，从 [localhost:8800](http://localhost:8800) 登录。连接真实后端时设置 `PUBLIC_MOCK=F` 和 `PUBLIC_API_BASE_URL`。本地数据的保存和重置见[开发工具](develop/README.md)。

| 命令 | 用途 |
| --- | --- |
| `pnpm run dev` / `pnpm run build` | 交互选择应用。传 `--apps system,example` 指定目标，传 `--apps all` 选择全部。 |
| `pnpm run check` | 校验应用、菜单和 Mock 权限。检查主应用、构建配置、开发工具、已检出子应用及临时生成的模板。 |
| `pnpm run mock:sync` | 停服后给本地快照补齐菜单和缺少的分组，保留已有记录和授权。使用独立文件时沿用相同的 `PBSTAR_MOCK_FILE`。 |
| `pnpm run create` | 新建内部子应用、接入已有外部工程，或为已有首个提交的外部仓库初始化模板。 |
| `pnpm run add` / `pnpm run remove` | 为选定的工作区工程添加或移除依赖。 |

灵感来源：[vue-vben-admin](https://github.com/vbenjs/vue-vben-admin)、[Geeker-Admin](https://github.com/HalseySpicy/Geeker-Admin)、[gi-demo](https://github.com/lin-97/gi-demo)、[teek-design-vue3](https://github.com/Kele-Bingtang/teek-design-vue3)。
