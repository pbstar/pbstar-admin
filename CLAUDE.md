# 仓库开发约定

安装、启动、检查、子应用接入及组件用法见 [README](README.md)。`@` 指向当前应用的 `src`，`@Pcomponents` 和 `@Passets` 指向共享组件和资源。

- 主应用从各子应用的 `src/constants/menus.ts` 读取菜单，按当前用户的权限过滤。菜单与按钮共用权限 key，按钮使用 `v-permission`。[权限规则](assets/utils/permission.ts)
- 主、子应用各有独立 Pinia。子应用挂载时从宿主同步初始状态，后续经 Wujie 事件同步。切换、失败重试及沙箱释放由宿主负责。[宿主](main/src/views/admin/app.vue) · [子应用](apps/useMicroApp.ts)
- 主、子应用共用请求封装，统一处理 token、401 和错误提示。轮询等静默请求可传 `config: { silent: true }`。[请求层](assets/request/index.ts)
- 本地开发和生产变量分别放在 `.env.development`、`.env.production`。浏览器可见的配置使用 `PUBLIC_` 前缀。[变量模板](.env.example)
