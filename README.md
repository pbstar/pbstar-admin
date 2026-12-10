<div align="center">
    <img src="https://github.com/pbstar/pbstar-admin/blob/main/main/src/assets/imgs/logo-w.png" height="80px" alt="PbstarAdmin Logo">
    <h1 style="margin-bottom:30px;margin-top:10px; font-weight: bold;">PbstarAdmin 微后台🎉</h1>
    <h4>
        <div style="margin-bottom:5px;">基于 <strong>wujie 微前端 + rsbuild 高性能构建 + pnpm monorepo</strong> 的现代化架构</div>
        <div style="margin-bottom:0;">集成 <strong>Vue3 + TypeScript + Pinia + Element Plus</strong> 主流技术体系，提供从开发到部署的完整解决方案</div>
    </h4>
</div>

<p align="center">
    <a href="http://pbstar-admin-docs.pbstar.cn/">
        <img src="https://img.shields.io/badge/📖_官方文档-5672CD?style=for-the-badge" alt="官方文档">
    </a>
    <a href="http://pbstar-admin.pbstar.cn/">
        <img src="https://img.shields.io/badge/🚀_在线演示-FF5722?style=for-the-badge" alt="在线演示">
    </a>
    <a href="https://github.com/pbstar/pbstar-admin">
        <img src="https://img.shields.io/badge/💬_微信-P24612582-07C160?style=for-the-badge" alt="WeChat">
    </a>
</p>

## ✨ 项目特点

- **🚀 微前端架构**: 基于腾讯 wujie 微前端框架，主子应用经共享 Pinia + wujie bus 同步状态，实现应用级解耦
- **📦 智能模块化**: pnpm monorepo 工作区管理，支持内外部子应用（in/out类型），外部子应用可独立 git 仓库管理
- **🧩 企业级组件化**: 共享组件库设计，@Pcomponents、@Passets 统一别名引用，支持跨应用组件复用
- **🔐 统一权限模型**: 菜单与按钮合并为统一权限模型，后端权限 key 驱动菜单与按钮显隐
- **⚙️ 全链路工程化**: 完整 CLI 工具链（create/dev/build/add/remove/check），自动化脚手架、依赖管理、打包部署
- **⚡ 极致现代化**: 全量 TypeScript，基于 Rsbuild 高性能构建，多环境配置，支持子应用独立开发、调试、打包

## 管理页面组件

用户、角色、权限和通知管理共用以下布局约定。业务页面负责字段、权限和保存请求，共享组件负责排列与交互。

| 用途 | 用法 |
| --- | --- |
| 列表布局 | 父容器提供可用高度，页面根元素使用 `p-list-page`。在其中组合 `p-title`、`p-search compact` 和 `p-table fill-height`，表格内部滚动，分页保持可见。 |
| 标题与操作 | 单标题用 `<p-title title="用户管理">`，新增按钮放在默认插槽。多标签继续使用 `list` 和 `v-model`。 |
| 详情表单 | 在 `p-form-fields` 容器中使用 `p-item`，标签会排在控件上方。筛选栏内的字段使用横向排列。 |
| 编辑抽屉 | 给 `p-dialog` 传入 `type="drawer"`、业务名称和 `mode`（`add`、`edit`、`view`）。组件生成标题与页脚。页面监听 `@save`，请求成功后将 `v-model` 设为 `false`。特殊操作使用 `#footer` 插槽。 |

[通知管理实现](apps/system/src/views/notice/index.vue) · [四个页面的截图与布局验证](docs/review/notice-layout/README.md)

## 📋 环境要求

- node >= 20.19.0（推荐使用 Node.js 22 LTS）
- pnpm >= 9.15.0

## 🚀 快速开始

```bash
# 克隆项目
git clone https://github.com/pbstar/pbstar-admin.git
# 进入项目目录
cd pbstar-admin
# 克隆外部子应用仓库（可选）
git submodule update --init
# 安装pnpm（如果已安装pnpm，请忽略此步骤）
npm install -g pnpm
# 安装依赖
pnpm install
# ts 检查
pnpm run check
# 启动项目
pnpm run dev
# 打包项目
pnpm run build
# 添加指定依赖包
pnpm run add
# 移除指定依赖包
pnpm run remove
# 创建子应用
pnpm run create
```

## 子应用接入与发布

运行 `pnpm run create`，选择内部模板、接入已有外部工程，或为已有首个提交的外部仓库初始化模板。已有工程须提供 `package.json`、`tsconfig.json`、`src/main.ts` 和默认导出菜单树的 `src/constants/menus.ts`。模板初始化遇到同名文件时会提示冲突。外部模板生成后，先在子仓库提交模板，再在主仓库记录更新后的子模块指针。

应用名称、图标、分组和构建信息统一维护在 [apps/apps.json](apps/apps.json)。创建成功后执行 `pnpm install` 更新工作区依赖，并为目标角色配置对应菜单权限。应用选择器及系统权限树自动读取登记信息。

- `pnpm run check` 检查主应用、开发工具和已检出的子应用，同时校验模板及登记信息。未初始化的可选外部应用会单独列出。
- `pnpm run build --apps system,example` 只构建列出的目标。`--apps all` 包含主应用及所有登记项。构建前请为目标子应用配置生产入口 `proUrl` 并初始化所需子模块。单独构建 main 时也需要全部已登记子应用的菜单源码和生产入口。
- 菜单由主应用构建时导入。发布涉及外部应用菜单的改动时，主仓库应检出相应的子模块版本，并同步发布主应用。

## 📁 项目结构

```
├── apps                        # 子应用
│ ├── example                   # 示例应用（内部，in）
│ ├── system                    # 系统应用（内部，in）
│ ├── out-app                   # 外部子应用（git submodule，独立仓库，out）
│ ├── appInit.ts                # 子应用公共初始化逻辑
│ ├── useMicroApp.ts            # 微应用挂载公共逻辑
│ └── apps.json                 # 子应用登记（构建、地址、分组和展示信息）
├── assets                      # 共享模块（stores/utils/directives/constants/css/iconfont）
├── components                  # 共享组件库（@Pcomponents）
├── main                        # 主应用（wujie 容器）
├── develop                     # 开发模块（CLI + 接口 mock）
│ ├── cli                       # CLI：create/dev/build/add/remove/check
│ └── mock                      # 接口 mock（主应用开发服务提供，写入本地 JSON）
├── .env.example                # 环境变量模板（本地 .env 为 gitignore）
├── .gitignore                  # git忽略文件
├── .gitmodules                 # git子模块配置
├── env.d.ts                    # 全局类型声明
├── package.json                # 依赖
├── tsconfig.base.json          # TypeScript 公共配置
├── pnpm-workspace.yaml         # 工作区配置
├── rsbuild.config.ts           # 打包配置
└── README.md                   # 说明
```

## 💝 致谢

本项目能够顺利完成，离不开以下优秀开源项目和工具，在此表示衷心感谢：

### 🏗️ 核心架构

- [**git-submodule**](https://git-scm.com/docs/git-submodule) - 用于实现外部子应用的独立版本控制
- [**wujie**](https://github.com/Tencent/wujie) - 腾讯开源的微前端框架，提供强大的微前端解决方案
- [**rsbuild**](https://github.com/web-infra-dev/rsbuild) - 基于 Rspack 的高性能构建工具，提供极速的构建体验
- [**pnpm**](https://github.com/pnpm/pnpm) - 快速、节省磁盘空间的包管理器，优化依赖管理
- [**vue**](https://github.com/vuejs/core) - 渐进式 JavaScript 框架，构建用户界面的基础

### 📚 灵感采集

- [vue-vben-admin](https://github.com/vbenjs/vue-vben-admin)、[Geeker-Admin](https://github.com/HalseySpicy/Geeker-Admin)、[gi-demo](https://github.com/lin-97/gi-demo)、[teek-design-vue3](https://github.com/Kele-Bingtang/teek-design-vue3)

开发时启用 `PUBLIC_MOCK=T` 后，各应用的 `/api` 请求共用主应用开发服务。首次使用从种子数据开始，旧浏览器的 `p_mock_data` 保留在原处。数据写入忽略提交的 `develop/.mock-data.json`，停服后移走该文件可重置。可用 `PBSTAR_MOCK_FILE` 指定独立测试数据文件。
