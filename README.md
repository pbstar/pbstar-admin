# PbstarAdmin 微后台

基于 Vue 3、TypeScript 和 Element Plus 的微前端后台。主应用提供登录、权限导航和页签，通过 Wujie 加载系统管理、示例及外部子应用。工程使用 pnpm 工作区和 Rsbuild。

[官方文档](http://pbstar-admin-docs.pbstar.cn/) · [在线演示](http://pbstar-admin.pbstar.cn/) · [更新日志](CHANGELOG.md) · 作者微信 P24612582

## 要改什么，先看哪里

| 想做的事 | 工程说明 |
| --- | --- |
| 改登录、首页、顶栏、侧栏、页签或排查路由 | [main · 主应用](main/README.md) |
| 查找业务页面、接口和示例，新增菜单或接入应用 | [apps · 子应用](apps/README.md) |
| 调整搜索栏、表格、表单、抽屉或弹窗 | [components · 共享组件](components/README.md) |
| 改公共请求配置、会话处理或全局样式 | [assets · 请求与样式](assets/README.md) |
| 改脚手架、代理或排查构建 | [develop · 开发工具](develop/README.md) |
| 启动或替换后端、迁移 JSON 数据 | [backend · 独立后端](backend/README.md) |

## 快速开始

需要 Node.js `^20.19.0 || >=22.12.0` 和 pnpm ≥ 9.15。首次检出时一并拉取外部子模块。

```bash
git clone --recurse-submodules https://github.com/pbstar/pbstar-admin.git
cd pbstar-admin
pnpm install
cp .env.example .env.development
```

在项目根目录打开两个终端。

1. 运行 `node backend/server.js` 启动本地演示服务。业务接口允许匿名读写，请勿对公网开放。已有后端时，直接把 `.env.development` 的 `PUBLIC_API_BASE_URL` 改成对应地址即可。
2. 运行 `pnpm run dev --apps all`，打开 [localhost:8800](http://localhost:8800)。本地演示账号为 `admin`、`common`、`user`，初始密码均为 `123456`。

| 命令 | 用途 |
| --- | --- |
| `pnpm run dev` / `pnpm run build` | 交互选择应用。传 `--apps system,example` 指定目标，传 `--apps all` 选择全部。 |
| `pnpm run check` | 校验应用和菜单，检查主应用、构建配置、开发工具、已检出子应用及临时生成的模板，并检查 Prettier 格式。 |
| `pnpm run format` | 用 Prettier 格式化工程代码和文档。 |
| `pnpm run create` | 用同一份模板创建内部或外部应用。外部应用需提供空仓库或仅含 README 的 Git 仓库。 |
| `pnpm run add` / `pnpm run remove` | 为选定的工作区工程添加或移除依赖。 |

## 命名约定

- 目录和文件名用小写连字符（kebab-case）。共享组件放在 `组件名/index.vue`，如 `components/p-title/index.vue`；主应用和子应用的组件按菜单或业务模块分类，放在 `大分类/组件名.vue`。
- JavaScript 中的组件名用大驼峰（PascalCase），如 `import { PTitle } from "@Pcomponents"`。模板中 `el-`、`p-` 开头的组件用小写连字符（如 `<el-button>`、`<p-title>`），其他组件用大驼峰（如 `<AppHeader>`、`<Bell>`）。
- 常量沿用大写下划线，如 `HOME_PATH`；其他变量、函数、属性和类型一般用小驼峰（camelCase）。

灵感来源：[vue-vben-admin](https://github.com/vbenjs/vue-vben-admin)、[Geeker-Admin](https://github.com/HalseySpicy/Geeker-Admin)、[gi-demo](https://github.com/lin-97/gi-demo)、[teek-design-vue3](https://github.com/Kele-Bingtang/teek-design-vue3)。
