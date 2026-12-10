---
name: develop
description: develop 模块（CLI 命令 create/dev/build/add/remove/check + 接口 mock）的用法说明
---

# 开发工具

常用命令、子应用接入及 mock 配置见 [README](../../../README.md)。CLI 入口由 [develop/package.json](../../../develop/package.json) 定义，应用清单和模板校验在 [registry.ts](../../../develop/cli/registry.ts)。

## 增加 mock 接口

1. 在 `develop/mock/data/` 中实现处理函数，使用共用响应格式 `{ code, msg, data }`。
2. 在[路由表](../../../develop/mock/index.ts)登记小写方法和路径，例如 `post:/system/user/getList`。新增写操作时核对该文件的写入判定，使变更持久化。
3. 主应用开发服务的[中间件](../../../develop/mock/middleware.ts)处理已登记请求，其余请求交给后续代理。数据从种子或本地 JSON 文件恢复。[持久化实现](../../../develop/mock/persist.ts)
