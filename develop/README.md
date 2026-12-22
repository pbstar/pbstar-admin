# 开发工具

在主仓库根目录运行 [pnpm 脚本](../package.json)。

| 命令 | 实现 |
| --- | --- |
| `dev` / `build` | [选择应用、启动和构建](cli/serve.ts) · [Rsbuild 入口、别名和代理](../rsbuild.config.ts) |
| `create` | [创建流程](cli/create.ts) · [复制模板](cli/copy-template.ts) · [外部仓库检查](cli/register-external.ts) · [接入步骤](../apps/README.md#创建和发布应用) |
| `check` | [检查脚本](cli/check.ts)校验[应用清单](cli/registry.ts)和[菜单、页面](cli/menus.ts)，使用 TypeScript 7.1 和 `@vue/content-mapper` 并行检查各工程和生成的[模板](cli/template)，最后检查格式 |
| `format` | [格式化](cli/format.ts)与检查共用 [Prettier 配置](cli/prettier.ts)，跳过外部仓库和后端数据文件 |
| `add` / `remove` | [选择工程并管理依赖](cli/dep.ts) |

## 开发与发布

- 开发服务将 `/api` 转发到 `.env.development` 中的 `PUBLIC_API_BASE_URL`，转发前去掉前缀。修改地址后重启开发服务。生产环境由网关执行相同规则。
- 开发和类型检查跳过未初始化的外部应用。构建 `main` 或 `all` 需要全部应用的菜单、页面和 `proUrl`。缺少子模块时运行 `git submodule update --init` 和 `pnpm install`。
- 产物位于 `develop/dist/<应用名>`，[归档插件](plugins/dist-zip-plugin.ts) 将 ZIP 写入 `develop/distZip`。
