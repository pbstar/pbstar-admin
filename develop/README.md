# 开发工具 develop

在主仓库根目录运行命令。[根脚本](../package.json) 将开发、构建、检查等操作交给这里的 CLI。

| 要做什么 | 入口 | 重点看哪里 |
| --- | --- | --- |
| 启动或构建应用 | [serve.ts](cli/serve.ts) | 选择应用和端口，再由 [Rsbuild 配置](../rsbuild.config.ts) 决定入口、别名和代理。 |
| 新建应用 | [create.ts](cli/create.ts) | [模板](cli/template)、[模板复制](cli/copy-template.ts)和[外部仓库检查与配置](cli/register-external.ts) |
| 检查项目 | [check.ts](cli/check.ts) | [应用登记](cli/registry.ts)、[菜单和页面](cli/menus.ts)，再检查各工程与临时生成的模板，并运行 Prettier 格式检查。 |
| 格式化项目 | [format.ts](cli/format.ts) | 文件范围和插件参数在 [prettier.ts](cli/prettier.ts)，与检查脚本共用。 |
| 增删工作区依赖 | [dep.ts](cli/dep.ts) | `pnpm run add` 和 `pnpm run remove` 的工程选择与参数处理 |

内外部应用使用同一份[页面模板](cli/template/src/views/list/index.vue)，包含标题和空状态。接入第一个接口时，在生成的应用中创建 `src/api/<业务名>.ts`，页面通过 `@/api/<业务名>` 引入。参见[子应用目录说明](../apps/README.md)。

## 接口代理

主应用和子应用都将 `/api` 转发到 `.env.development` 中的 `PUBLIC_API_BASE_URL`，转发前去掉 `/api`。更换地址后重启前端开发服务。生产部署由网关执行相同的转发规则。

## 排查构建

开发和类型检查会跳过未初始化的[外部应用](../apps/README.md)。`pnpm run build --apps main` 和 `--apps all` 都需要全部应用的菜单、页面和生产入口。缺少子模块时，先运行 `git submodule update --init` 和 `pnpm install`。

构建产物在 `develop/dist/<应用名>`，[归档插件](plugins/dist-zip-plugin.ts) 将 ZIP 写到 `develop/distZip`。
