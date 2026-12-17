# 开发工具 develop

在主仓库根目录运行命令。[根脚本](../package.json) 将开发、构建、检查等操作交给这里的 CLI。

| 要做什么 | 入口 | 重点看哪里 |
| --- | --- | --- |
| 启动或构建应用 | [serve.ts](cli/serve.ts) | 选择应用和端口，再由 [Rsbuild 配置](../rsbuild.config.ts) 决定入口、别名和代理。 |
| 新建应用 | [create.ts](cli/create.ts) | [模板](cli/template)、[模板复制](cli/copyTemplate.ts)和[外部仓库检查与配置](cli/registerExternal.ts) |
| 检查项目 | [check.ts](cli/check.ts) | [应用登记](cli/registry.ts)、[菜单和页面](cli/menus.ts)、[Mock 权限](cli/permissions.ts)，再检查各工程与临时生成的模板。 |
| 增删工作区依赖 | [dep.ts](cli/dep.ts) | `pnpm run add` 和 `pnpm run remove` 的工程选择与参数处理 |

内外部应用使用同一份[静态页面模板](cli/template/src/views/list/index.vue)。接入第一个接口时，在生成的应用中创建 `src/api/<业务名>.ts`，页面通过 `@/api/<业务名>` 引入。参见[子应用目录说明](../apps/README.md)。

## 新增 Mock 接口

1. 在 [mock/data](mock/data) 对应业务文件中实现处理函数。用 `import type` 从应用的 `src/api` 复用类型，避免开发服务加载浏览器端请求代码。参见[通知 Mock](mock/data/notice.ts)。
2. 在[路由表](mock/index.ts) 注册方法和路径，例如 `post:/system/notice/getList`。[中间件](mock/middleware.ts) 会去掉请求路径的 `/api` 前缀，解析参数并传入当前用户 ID。
3. 设置 `PUBLIC_MOCK=T` 后从主应用访问。子应用请求会代理到主应用的开发服务。需要持久化新数据集合时，检查[快照的保存与恢复](mock/persist.ts)。

已有快照会覆盖初始数据。环境变量 `PBSTAR_MOCK_FILE` 可指定独立快照路径。新增菜单时可停服运行 `pnpm run mock:sync` 更新快照，保留原有授权。要从种子数据重新开始，先停服并移走 `develop/.mock-data.json`，指定过 `PBSTAR_MOCK_FILE` 时使用对应路径。

## 排查构建

开发、类型检查和 Mock 同步会跳过未初始化的[外部应用](../apps/README.md)。`pnpm run build --apps main` 和 `--apps all` 都需要全部应用的菜单、页面和生产入口。缺少子模块时，先运行 `git submodule update --init` 和 `pnpm install`。

构建产物在 `develop/dist/<应用名>`，[归档插件](plugins/distZipPlugin.ts) 将 ZIP 写到 `develop/distZip`。
