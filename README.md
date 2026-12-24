# PbstarAdmin 微后台

PbstarAdmin 是基于 Vue 3、TypeScript 和 Element Plus 的微前端后台，采用 **Wujie（无界）** 加载子应用，使用 **Rsbuild** 按应用构建。

[在线演示](http://pbstar-admin.pbstar.cn/) · [子应用开发指南](apps/README.md) · [更新日志](CHANGELOG.md)

## 核心特色

- **Wujie 微前端**。主应用统一管理登录、权限、导航和页签。子应用可以直接获取当前用户、跨应用跳转和收发实时事件。
- **Rsbuild 多应用构建**。主应用和子应用共用一份构建配置。开发时可只启动主应用和需要联调的子应用，发布时可单独构建改动过的业务应用。
- **[快捷面板](apps/README.md#快捷面板)**。在悬浮窗中打开另一个页面，拖动窗口调整位置和大小。两个页面可同时操作、实时通信，最小化后保留页面状态。

## 快速开始

准备 Node.js `^20.19.0 || >=22.12.0` 和 pnpm ≥ 9.15。首次安装时执行以下命令。

```bash
git clone --recurse-submodules https://github.com/pbstar/pbstar-admin.git
cd pbstar-admin
pnpm install
cp .env.example .env.development
```

在仓库根目录打开两个终端。

1. 运行 `node backend/server.js` 启动接口。[演示后端](backend/README.md)的部分接口允许匿名读写，仅限本地使用。已有后端时，直接在 `.env.development` 填写 `PUBLIC_API_BASE_URL`，跳过这一步。
2. 运行 `pnpm run dev --apps system,example` 启动前端，打开 [http://localhost:8800](http://localhost:8800)。演示账号 `admin`、`common`、`user` 的初始密码均为 `123456`。

上述命令只启动主应用、系统应用和示例应用。要联调外部应用，按[应用清单](apps/apps.json)指定 `--apps out-app`，或用 `--apps all` 启动全部应用。

## 开发常用入口

| 要做什么 | 从这里开始 |
| --- | --- |
| 加菜单、配权限、打开详情页 | [新增页面](apps/README.md#新增页面) · [菜单与页签](apps/README.md#菜单与页签) |
| 获取当前用户、跨应用传参或发消息 | [登录用户与权限](apps/README.md#登录用户与权限) · [跳转与传参](apps/README.md#跳转与传参) · [应用间通信](apps/README.md#应用间通信) |
| 写列表、表单和接口 | [共享组件](components/README.md) · [请求与公共类型](assets/README.md) · [接口联调](backend/README.md) |
| 创建应用、安装依赖、检查和构建 | [开发命令](develop/README.md) |
| 排查菜单缺失、页面打不开 | [主应用联调排查](main/README.md) |
