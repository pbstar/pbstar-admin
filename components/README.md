# 共享组件

从 [@Pcomponents](index.ts) 按需导入。普通页面使用 `p-page` 样式类，列表使用 `p-list-page` 样式类。

| 组件 | 常用写法 |
| --- | --- |
| [PIcon](p-icon/index.vue) | `name` 填写 Element Plus 图标名或远程图片地址 |
| [PTitle](p-title/index.vue) | `title` 设置标题，`icon` 与 `PIcon` 的 `name` 写法相同，默认插槽放操作按钮 |
| [PSearch](p-search/index.vue) | 插槽放筛选项。传入 `loading`，监听 `@search` 和 `@reset` |
| [PTable](p-table/index.vue) | 默认显示序号列，传 `:show-index="false"` 隐藏。传入 `total` 开启[分页](#表格和分页) |
| [PItem](p-item/index.vue) | `label` 设置标签，`required` 显示必填标记。查看模式传 `is-view`，用 `text` 或 `#view` 展示内容 |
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

`PTitle` 的默认插槽放操作按钮。长标题和按钮组可以换行，按钮间距由组件统一设置。

## 表格和分页

分页列表用 [useTablePagination](p-table/useTablePagination.ts) 管理查询状态。接口接收筛选条件和 `PageParams`，返回 `request` 封装的 `PageResult<T>`。将 `loading` 同时传给搜索栏和表格。查询期间搜索按钮显示加载状态，按回车不会重复提交，重置按钮暂时禁用。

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

默认查询第 1 页，每页 10 条。页码或每页条数变化时自动查询。筛选条件使用可复制的普通数据。

| 方法 | 行为 |
| --- | --- |
| `search()` | 提交当前筛选条件，从第 1 页查询 |
| `reset()` | 恢复初始化时的筛选条件，从第 1 页查询，保留每页条数 |
| `reload()` | 用上次提交的条件刷新当前页，适用于重试和保存成功后刷新 |
| `reloadAfterDelete()` | 删除成功后调用。当前页仅有一条记录且页码大于 1 时回退一页，否则刷新当前页 |

翻页和刷新不会提交输入框中尚未搜索的修改。多次请求重叠时，只有最后一次请求能更新列表、错误和加载状态。

树形列表或自行管理页码的页面可以使用 [useTableRequest](p-table/useTableRequest.ts)。传入查询函数和空结果，调用 `reload()` 触发查询。查询函数返回 `undefined` 时清空结果并忽略之前的请求，见[用户权限查询](../apps/system/src/views/user-permission/index.vue)。

即使 `total` 为 0，表格也会显示分页器。每页可选 10、20、50 或 100 条。序号跨页连续，翻页或切换每页条数时表格滚回顶部。查询出错时隐藏分页器，点击「重试」刷新当前页。

搜索栏和分页器按 `p-list-page` 的内容宽度调整，放在快捷面板中也适用。以下规则会叠加生效。

| 容器宽度 | 布局变化 |
| --- | --- |
| 不超过 930px | 筛选项改为自适应网格，标签放在控件上方 |
| 不超过 850px | 隐藏跳页输入框 |
| 小于 600px | 隐藏每页条数选择器，保留当前每页条数 |
| 小于 420px | 仅保留总条数、上一页、当前页和下一页 |

用 `const Column = ElTableColumn<NoticeItem>` 可推导插槽中的 `row` 类型，完整示例见[通知列表](../apps/system/src/views/notice/index.vue)。

普通表格省略 `total` 和两个分页绑定，序号从 1 开始。树形表格可以隐藏序号列，`row-key` 等属性会传给 `el-table`，见[权限管理](../apps/system/src/views/permission/index.vue)。

```vue
<p-table :data="tableData" :show-index="false" row-key="id">
  <el-table-column prop="name" label="名称" />
</p-table>
```

## 表单字段

`PItem` 默认将标签放在控件上方，相邻字段自动留出 20px 间距。放进 `PSearch` 后，搜索栏会根据可用宽度调整排列方式。

`PItem` 默认插槽放编辑控件。传入 `is-view` 后优先显示 `#view` 插槽，未提供时显示 `text`。空字符串、`null` 和 `undefined` 显示为「—」，数字 0 正常显示。省略 `required` 时沿用 Element Plus 表单的必填规则。

```vue
<div>
  <p-item label="姓名" required :is-view="isView" :text="detailInfo.name">
    <el-input v-model="detailInfo.name" />
  </p-item>
  <p-item label="头像地址" :is-view="isView">
    <template v-if="detailInfo.avatar" #view>
      <el-avatar :src="detailInfo.avatar" />
      <span>{{ detailInfo.avatar }}</span>
    </template>
    <el-input v-model="detailInfo.avatar" />
  </p-item>
</div>
```

页面自行处理加载、校验与保存。详情加载失败时，页面用 `ElMessage` 提示业务错误，网络错误由请求层统一提示。见[用户详情](../apps/system/src/views/user/detail.vue)和[角色权限标签](../apps/system/src/views/role/detail.vue)。

自定义多列布局时，如果容器已用 `gap` 设置间距，可在该容器上设置 `--p-item-spacing: 0`，避免叠加字段上边距。见[个人资料](../main/src/views/admin/user.vue)和[多列详情](../apps/example/src/views/list/detail.vue)。

## 抽屉和弹窗

`PDrawer` 和 `PDialog` 都用 `v-model` 控制开关，`title` 传完整标题，`#footer` 放操作按钮。两者默认宽度为 520px，长标题和页脚按钮可换行，内容过长时在主体区域滚动。抽屉可切换全屏，关闭后恢复默认宽度。两者关闭后都会销毁插槽内容，见[通知表单](../apps/system/src/views/notice/detail.vue)。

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
    <p-item label="部门名称" is-view text="研发部" />
    <template #footer>
      <el-button @click="open = false">关闭</el-button>
    </template>
  </p-dialog>
</template>
```
