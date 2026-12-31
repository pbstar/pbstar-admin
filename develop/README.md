# 开发命令

先完成[环境准备](../README.md#快速开始)。以下命令都在项目根目录执行。

## 本地开发

```bash
pnpm run dev --apps example         # 主应用和示例应用
pnpm run dev --apps system,example  # 同时联调系统应用和示例应用
pnpm run dev --apps all             # 全部应用
```

`--apps` 使用[应用清单](../apps/apps.json)中的 `appKey`，多个标识用英文逗号分隔。开发时会自动启动主应用，从 [localhost:8800](http://localhost:8800) 登录。子应用代码修改后，等编译完成再刷新浏览器。

| 命令 | 用途 |
| --- | --- |
| `pnpm run add` / `pnpm run remove` | 选择工程并添加或移除依赖。业务专用依赖装到对应子应用 |
| `pnpm run check` | 检查应用配置、菜单、图标、页面路径、类型和格式 |
| `pnpm run format` | 用 Prettier 格式化代码，跳过外部子应用 |

## 创建应用

1. 运行 `pnpm run create`，选择内部或外部应用，填写标识、名称和图标。标识可用小写字母、数字和连字符，不能以连字符开头。
2. 工具会创建 `apps/<appKey>` 并写入应用清单。运行 `pnpm install` 安装依赖。
3. 启动系统应用和新应用，按[授权步骤](../apps/README.md#授权并验证)为模板菜单授权。例如新应用标识为 `sales`，运行 `pnpm run dev --apps system,sales`，菜单权限标识为 `sales_list`。

外部应用使用独立的 Git 仓库。请提供以 `.git` 结尾的空仓库地址，也可使用仅含 README 的仓库。工具会在子仓库本地提交模板并登记子模块。先推送子仓库，再提交主仓库中的 `.gitmodules`、子模块和应用清单。

## 构建与发布

在[应用清单](../apps/apps.json)中填写各子应用的生产入口 `proUrl`，运行 `pnpm run check`。构建时 `--apps` 只包含需要发布的应用。

| 改动 | 构建命令 |
| --- | --- |
| 只改示例应用的页面或接口 | `pnpm run build --apps example` |
| 只改菜单名称、顺序、图标或 `activeMenu` | `pnpm run build --apps main` |
| 在示例应用新增页面并登记菜单，或修改页面路径和目录 | `pnpm run build --apps main,example` |
| 公共代码影响全部应用 | `pnpm run build --apps all` |

省略 `--apps` 时，`dev` 和 `build` 都会进入交互选择，主应用必选。构建主应用会检查所有子应用的菜单、页面和生产入口。若缺少外部应用，先运行 `git submodule update --init` 和 `pnpm install`。

将 `develop/dist/<appKey>/` 下的文件发布到对应站点，压缩包在 `develop/distZip/`。主应用使用浏览器历史路由，部署时让 `/admin/*` 和 `/login` 等前端路由回退到主应用的 `index.html`，`/api` 请求按[后端代理规则](../backend/README.md#接入自己的后端)转发。
