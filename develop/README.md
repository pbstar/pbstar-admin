# 开发命令

在仓库根目录执行。应用标识见 [apps.json](../apps/apps.json)，多个标识用英文逗号分隔。

开发和构建共用 [Rsbuild 配置](rsbuild.config.ts)。入口、别名和输出路径均以仓库根目录为基准。

| 命令 | 用途 |
| --- | --- |
| `pnpm run dev --apps example` | 启动主应用和示例应用 |
| `pnpm run dev --apps system,example` | 联调两个子应用，使用 `--apps all` 启动全部 |
| `pnpm run add` / `pnpm run remove` | 按提示选择目标工程和依赖，业务专用依赖装到对应子应用 |
| `pnpm run check` | 检查应用配置、菜单、图标、页面路径、类型及格式 |
| `pnpm run format` | 使用 Prettier 格式化代码，跳过外部子应用 |

`dev` 始终启动主应用。`build` 只构建 `--apps` 指定的应用。省略 `--apps` 时，两条命令都会进入交互选择，主应用必选。

## 代码约定

- 文件和目录用小写连字符。组件和类型用大驼峰，变量、函数和属性用小驼峰，常量用大写下划线。
- 模板中的 Element Plus 和共享组件写作 `<el-button>`、`<p-title>`。业务组件写作 `<UserForm>`。独立图标用 `<p-icon name="Bell" />`，按钮的 `:icon` 直接传图标组件。

## 创建应用

运行 `pnpm run create` 创建并登记 `apps/<appKey>`。标识可用小写字母、数字和连字符，不能以连字符开头。创建后运行 `pnpm install`，再按[新增页面](../apps/README.md#新增页面)中的步骤为模板菜单授权。

选择应用图标时，可搜索 Element Plus 图标或粘贴远程图片地址，默认选中 `Menu`。

外部应用使用空仓库或仅含 README 的仓库。工具会在子仓库本地提交模板并登记子模块。先推送子仓库，再提交主仓库的应用清单和子模块变更。

## 构建与发布

先在 [apps.json](../apps/apps.json) 填写子应用的生产入口 `proUrl`，再运行 `pnpm run check`。

| 改动范围 | 构建命令 |
| --- | --- |
| 只改 example 的页面或接口 | `pnpm run build --apps example` |
| 只改 `src/menus.json` 中的菜单名称、图标、顺序或 [`activeMenu`](../apps/README.md#菜单与页签) | `pnpm run build --apps main` |
| 在 example 新增页面并登记菜单，或同时修改页面路径和目录 | `pnpm run build --apps main,example` |
| 需要发布全部应用 | `pnpm run build --apps all` |

构建主应用会检查所有子应用的菜单、页面和生产入口。缺少外部应用时先运行 `git submodule update --init` 和 `pnpm install`。产物在 `develop/dist/<应用标识>`，压缩包在 `develop/distZip`。
