# 共享组件

从 [`@Pcomponents`](index.ts) 按需导入组件。普通页面用 `p-page` 包裹内容，带搜索栏和表格的列表页用 `p-list-page`。

[表格和分页](#表格和分页) · [表单字段](#表单字段) · [抽屉和弹窗](#抽屉和弹窗) · [图标和标题](#图标和标题)

## 表格和分页

给 `PTable` 传入 `total` 即可显示分页器。下面用系统应用的[通知接口](../apps/system/src/api/notice.ts)实现搜索、翻页和失败重试。

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ElInput, ElTableColumn } from "element-plus";
import { PItem, PSearch, PTable } from "@Pcomponents";
import { useTablePagination } from "@Pcomponents/p-table/useTablePagination";
import {
  getNoticeList,
  type NoticeFilters,
  type NoticeItem,
} from "@/api/notice";

const Column = ElTableColumn<NoticeItem>;
const filters = ref<NoticeFilters>({});
const { page, pageNumber, pageSize, loading, error, search, reset, reload } =
  useTablePagination(getNoticeList, filters);
</script>

<template>
  <div class="p-list-page">
    <p-search :loading="loading" @search="search" @reset="reset">
      <p-item label="通知标题">
        <el-input v-model="filters.title" clearable />
      </p-item>
    </p-search>
    <p-table
      v-model:page-number="pageNumber"
      v-model:page-size="pageSize"
      :data="page.list"
      :total="page.total"
      :loading="loading"
      :error="error"
      @retry="reload"
    >
      <Column prop="title" label="标题" />
    </p-table>
  </div>
</template>
```

[`useTablePagination`](p-table/useTablePagination.ts) 自动查询第 1 页，默认每页 10 条。翻页和刷新沿用上次提交的筛选条件，输入框中尚未搜索的修改不会生效。

| 操作 | 调用方法 |
| --- | --- |
| 搜索 | `search()` 提交当前条件，从第 1 页查询 |
| 重置 | `reset()` 恢复初始条件并返回第 1 页，保留每页条数 |
| 保存成功或查询失败后重试 | `reload()` 刷新当前页 |
| 删除成功 | `reloadAfterDelete()` 刷新当前页。若删掉本页唯一一条记录且有上一页，自动退回上一页 |

**不需要分页时**，省略 `total`、`v-model:page-number` 和 `v-model:page-size`。树形表格可用 `:show-index="false"` 隐藏序号列，`row-key` 等属性会传给 `el-table`。

[权限管理](../apps/system/src/views/permission/index.vue)等自行控制查询时机的页面可用 [`useTableRequest`](p-table/useTableRequest.ts)。传入查询函数和空结果，调用 `reload()` 发起请求。查询函数返回 `undefined` 时清空结果。

## 表单字段

`PItem` 的默认插槽放编辑控件。传入 `is-view` 后显示 `text`，需要展示头像、标签等内容时使用 `#view` 插槽。

```vue
<p-item label="姓名" required :is-view="isView" :text="form.name">
  <el-input v-model="form.name" />
</p-item>
<p-item label="角色" :is-view="isView">
  <template #view><el-tag>{{ roleName }}</el-tag></template>
  <el-input v-model="form.role" />
</p-item>
```

相邻字段自动留出间距。使用 `gap` 排列多列字段时，可在容器上设置 `--p-item-spacing: 0`，见[个人资料](../main/src/views/admin/user.vue)。

## 抽屉和弹窗

编辑表单可以用 `PDrawer`，查看摘要可以用 `PDialog`。两者都用 `v-model` 控制开关，关闭后销毁插槽内容。需要保留的草稿放在父组件中。

```vue
<p-dialog v-model="open" title="部门详情">
  <p-item label="部门名称" is-view text="研发部" />
  <template #footer>
    <el-button @click="open = false">关闭</el-button>
  </template>
</p-dialog>
```

完整示例见[通知列表的编辑抽屉](../apps/system/src/views/notice/index.vue)和[用户列表的摘要弹窗](../apps/example/src/views/list/index.vue)。

## 图标和标题

`PTitle` 的默认插槽放操作按钮。`icon` 和 `PIcon` 的 `name` 都支持 [Element Plus 图标名](https://element-plus.org/zh-CN/component/icon.html)或完整的 HTTP(S) 图片地址。

```vue
<p-title title="用户管理" icon="User">
  <el-button type="primary" @click="open = true">新增用户</el-button>
</p-title>
<p-icon name="Setting" :size="20" color="#2563eb" />
```

调整全局间距、颜色和弹窗宽度时，修改[公共样式变量](../assets/css/variables.css)。
