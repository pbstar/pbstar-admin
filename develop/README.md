# 开发命令

在仓库根目录执行。应用标识见 [apps.json](../apps/apps.json)，多个标识用英文逗号分隔。

| 命令 | 用途 |
| --- | --- |
| `pnpm run dev --apps example` | 启动主应用和示例应用 |
| `pnpm run dev --apps system,example` | 联调两个子应用，使用 `--apps all` 启动全部 |
| `pnpm run add` / `pnpm run remove` | 按提示选择目标工程和依赖，业务专用依赖装到对应子应用 |
| `pnpm run check` | 检查应用配置、菜单和页面路径、类型及格式 |
| `pnpm run format` | 使用 Prettier 格式化代码，跳过外部子应用 |

省略 `--apps` 时，`pnpm run dev` 和 `pnpm run build` 会提示选择应用，默认包含主应用。只构建子应用时显式指定 `--apps`。

## 代码约定

- 文件和目录用小写连字符。组件和类型用大驼峰，变量、函数和属性用小驼峰，常量用大写下划线。
- 模板中的 Element Plus 和共享组件写作 `<el-button>`、`<p-title>`。业务组件和图标写作 `<UserForm>`、`<Bell>`。

## 创建应用

运行 `pnpm run create`，按提示填写标识、名称并选择图标。命令会创建 `apps/<appKey>` 并登记应用。执行 `pnpm install`，按[新增页面](../apps/README.md#新增页面)中的授权步骤登记模板菜单权限。

外部应用使用空仓库或仅含 README 的仓库。工具会在子仓库本地提交模板并登记子模块。先推送子仓库，再提交主仓库的应用清单和子模块变更。

## 构建与发布

先在 [apps.json](../apps/apps.json) 填写子应用的生产入口 `proUrl`，再运行 `pnpm run check`。

| 改动范围 | 构建命令 |
| --- | --- |
| 只改 example 的页面或接口 | `pnpm run build --apps example` |
| 新增应用或修改 example 的菜单、入口 | `pnpm run build --apps main,example` |
| 需要发布全部应用 | `pnpm run build --apps all` |

构建主应用会检查所有子应用的菜单、页面和生产入口。缺少外部应用时先运行 `git submodule update --init` 和 `pnpm install`。产物在 `develop/dist/<应用标识>`，压缩包在 `develop/distZip`。
