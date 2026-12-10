---
name: p-components
description: 使用项目公共组件库 @Pcomponents 构建页面/视图的用法说明（p-search/p-table/p-dialog/p-item/p-title/p-icon 等）
---

# 公共组件

通过 `@Pcomponents` 导入[组件入口](../../../components/index.ts)导出的组件。管理列表、筛选栏、字段和抽屉的组合方式见 [README](../../../README.md#管理页面组件)。

- 列表分页传入 `{ pageNumber, pageSize, total }` 并监听 `paginationChange`。需要自定义表格工具栏时使用 `#topLeft` 或 `#topRight`。[列表示例](../../../apps/system/src/views/notice/index.vue)
- 详情表单可用 `defineExpose` 暴露 `getFormValue()` 供父页保存。[表单示例](../../../apps/system/src/views/notice/components/detail.vue)
- `p-icon` 支持 `el-icon-` 开头的 Element Plus 图标及 `p-icon-` 开头的项目图标。新增共享组件时在 `components/base/` 或 `components/more/` 实现并从统一入口导出。
