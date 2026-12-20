# PbstarAdmin 微后台

基于 Vue 3、TypeScript 和 Element Plus 的微前端后台。主应用提供登录、权限导航和页签，通过 Wujie 加载系统管理、示例及外部子应用。工程使用 pnpm 工作区和 Rsbuild。

[在线演示](http://pbstar-admin.pbstar.cn/) · [更新日志](CHANGELOG.md)

## 快速开始

需要 Node.js `^20.19.0 || >=22.12.0` 和 pnpm ≥ 9.15。

```bash
git clone --recurse-submodules https://github.com/pbstar/pbstar-admin.git
cd pbstar-admin
pnpm install
cp .env.example .env.development
```

在根目录打开两个终端。

1. 运行 `node backend/server.js`。演示接口允许匿名读写，请勿对公网开放。已有后端可跳过这步，在 `.env.development` 设置 `PUBLIC_API_BASE_URL`。
2. 运行 `pnpm run dev --apps all`，打开 [localhost:8800](http://localhost:8800)。演示账号为 `admin`、`common`、`user`，初始密码均为 `123456`。

## 工程导航

| 模块 | 内容 |
| --- | --- |
| [main](main/README.md) | 登录、首页、导航、页签和路由 |
| [apps](apps/README.md) | 业务页面、接口、菜单和应用接入 |
| [components](components/README.md) | 标题、筛选栏、表格、表单项、抽屉和弹窗 |
| [assets](assets/README.md) | 请求、会话和全局样式 |
| [develop](develop/README.md) | 脚手架、代理、检查和构建 |
| [backend](backend/README.md) | 演示接口、数据迁移和后端替换 |

## 常用命令

| 命令 | 用途 |
| --- | --- |
| `pnpm run dev` / `pnpm run build` | 交互选择应用，或传 `--apps system,example` 指定应用、`--apps all` 选择全部 |
| `pnpm run check` / `pnpm run format` | 检查应用配置、类型和格式 / 用 Prettier 格式化 |
| `pnpm run create` | 从模板创建内部或外部子应用 |
| `pnpm run add` / `pnpm run remove` | 为指定工程添加或移除依赖 |

## 命名约定

- 文件和目录用小写连字符。共享组件放在 `组件名/index.vue`，应用内组件按业务放在 `分类/组件名.vue`。
- 组件名用大驼峰。模板中写 `<el-button>`、`<p-title>`，其他组件写 `<AppHeader>`、`<Bell>`。
- 常量用大写下划线，类型用大驼峰，变量、函数和属性用小驼峰。

灵感来源：[vue-vben-admin](https://github.com/vbenjs/vue-vben-admin)、[Geeker-Admin](https://github.com/HalseySpicy/Geeker-Admin)、[gi-demo](https://github.com/lin-97/gi-demo)、[teek-design-vue3](https://github.com/Kele-Bingtang/teek-design-vue3)。
