# 共享组件

从 [@Pcomponents](index.ts) 按需导入。普通页面使用 `p-page`，列表使用 `p-list-page`，表单字段放在 `p-form-fields` 容器中。

| 组件 | 常用写法 |
| --- | --- |
| [PIcon](p-icon/index.vue) | `name` 填写 Element Plus 图标名或远程图片地址 |
| [PTitle](p-title/index.vue) | `title` 设置标题，`icon` 与 `PIcon` 的 `name` 写法相同，默认插槽放操作按钮 |
| [PSearch](p-search/index.vue) | 插槽放筛选项。传入 `loading`，监听 `@search` 和 `@reset` |
| [PTable](p-table/index.vue) | 默认显示序号列，传 `:show-index="false"` 隐藏。传入 `total` 开启[分页](#表格和分页) |
| [PItem](p-item/index.vue) | `label` 设置标签，`required` 显示必填标记。查看模式传 `view` 和 `text` |
| [PDrawer](p-drawer/index.vue) | 当前页面内的表单抽屉 |
| [PDialog](p-dialog/index.vue) | 居中弹窗，适合查看摘要或填写少量字段 |

## 图标和标题

```vue
<script setup lang="ts">
import { PIcon, PTitle } from "@Pcomponents";
</script>

<template>
  <p-title title="用户管理" icon="User" />
  <p-icon name="Setting" :size="20" color="#2563eb" />
  <p-icon
    name="https://ydlunacommon-cdn.nosdn.127.net/31cf4b56e6c0b3af668aa079de1a898c.png"
  />
</template>
```

`size` 默认跟随字号，`color` 只对内置图标生效。远程图片请填写完整的 HTTP 或 HTTPS 地址。图标不存在或图片加载失败时显示 `Grid`。

## 表格和分页

分页列表用 [usePagination](../assets/README.md#列表查询) 管理查询状态。将 `loading` 同时传给搜索栏和表格。查询期间搜索按钮显示加载状态，按回车不会重复提交，重置按钮暂时禁用。

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ElInput, ElTableColumn } from "element-plus";
import { PItem, PSearch, PTable } from "@Pcomponents";
import { usePagination } from "@Passets/composables/usePagination";
import {
  getNoticeList,
  type NoticeFilters,
  type NoticeItem,
} from "@/api/notice";

const Column = ElTableColumn<NoticeItem>;
const filters = ref<NoticeFilters>({});
const { page, pageNumber, pageSize, loading, error, search, reset, reload } =
  usePagination(getNoticeList, filters);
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

即使 `total` 为 0，表格也会显示分页器。每页可选 10、20、50 或 100 条。序号跨页连续，翻页或切换每页条数时表格滚回顶部。查询出错时隐藏分页器，点击「重试」刷新当前页。

用 `const Column = ElTableColumn<NoticeItem>` 可推导插槽中的 `row` 类型，完整示例见[通知列表](../apps/system/src/views/notice/index.vue)。

普通表格省略 `total` 和两个分页绑定，序号从 1 开始。树形表格可以隐藏序号列，`row-key` 等属性会传给 `el-table`，见[权限管理](../apps/system/src/views/permission/index.vue)。

```vue
<p-table :data="tableData" :show-index="false" row-key="id">
  <el-table-column prop="name" label="名称" />
</p-table>
```

## 抽屉和弹窗

`PDrawer` 和 `PDialog` 都用 `v-model` 控制开关，`title` 传完整标题，`#footer` 放操作按钮。关闭后会销毁插槽内容。表单校验和保存逻辑由业务页面处理，见[通知表单](../apps/system/src/views/notice/detail.vue)。

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ElButton } from "element-plus";
import { PDialog, PItem } from "@Pcomponents";

const open = ref(false);
</script>

<template>
  <el-button @click="open = true">查看详情</el-button>
  <p-dialog v-model="open" title="部门详情">
    <p-item label="部门名称" view text="研发部" />
    <template #footer>
      <el-button @click="open = false">关闭</el-button>
    </template>
  </p-dialog>
</template>
```
