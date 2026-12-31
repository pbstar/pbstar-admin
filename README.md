# PbstarAdmin 微后台

[在线演示](http://pbstar-admin.pbstar.cn/) · [快速开始](#快速开始) · [子应用开发](apps/README.md) · [更新日志](CHANGELOG.md)

PbstarAdmin 是一个基于 Vue 3、TypeScript 和 Element Plus 的微前端后台。主应用统一管理登录、权限和导航，通过 Wujie 加载业务应用。各业务应用可以独立开发，用 Rsbuild 单独构建和发布。

## 快速开始

环境要求为 Node.js `^22.13.0 || >=24.0.0` 和 pnpm 9.15 或更高版本。

```bash
git clone --recurse-submodules https://github.com/pbstar/pbstar-admin.git
cd pbstar-admin
pnpm install
cp .env.example .env.development
```

在项目根目录打开两个终端。**演示后端仅供本地使用，部分接口允许匿名读写。** 已[接入自己的后端](backend/README.md#接入自己的后端)时，跳过第一条命令。

| 终端 | 命令 |
| --- | --- |
| 1 · 启动演示后端 | `node backend/server.js` |
| 2 · 启动主应用和所有子应用 | `pnpm run dev --apps all` |

打开 [http://localhost:8800](http://localhost:8800)，选择演示账号并填写验证码。超级管理员 `admin`、普通管理员 `common` 和普通用户 `user` 的初始密码均为 `123456`。

## 用管理员账号体验

- 在「系统应用 → 用户管理」中，从右侧[快捷面板](apps/README.md#快捷面板)打开「用户权限查询」。点击列表中的「查看」，面板会同步显示该用户的权限。
- 在「示例应用 → 用户列表」中，点击「查看」打开详情，点击「用户列表」页签返回。点击「编辑」可在抽屉中修改资料。

## 开发指南

| 任务 | 文档 |
| --- | --- |
| 创建子应用、安装依赖、构建发布 | [开发命令](develop/README.md) |
| 新增页面、配置权限、跨应用跳转 | [子应用开发](apps/README.md) |
| 编写列表、表单、抽屉和弹窗 | [共享组件](components/README.md) |
| 调用接口、处理错误 | [前端请求](assets/README.md) · [后端接入](backend/README.md) |
| 排查登录、菜单或页面加载问题 | [联调排查](main/README.md) |
