# 共享组件

从 [@Pcomponents](index.ts) 按需导入。普通页面使用 `p-page`，列表使用 `p-list-page`，表单字段放在 `p-form-fields` 容器中。

| 组件 | 常用写法 |
| --- | --- |
| [PTitle](p-title/index.vue) | `title` 设置标题，`icon` 传图标组件，默认插槽放操作按钮 |
| [PSearch](p-search/index.vue) | 插槽放筛选项。监听 `@search` 和 `@reset`，由页面处理条件和页码 |
| [PTable](p-table/index.vue) | 传 `data`、`loading` 和 `error`，监听 `@retry`。自带序号列，其余列使用 `el-table-column` |
| [PItem](p-item/index.vue) | `label` 设置标签，`required` 显示必填标记。查看模式传 `view` 和 `text` |
| [PDrawer](p-drawer/index.vue) | 当前页面内的表单抽屉。跨页面查看请用[快捷工作台](../apps/README.md#快捷工作台) |
| [PDialog](p-dialog/index.vue) | 居中弹窗，适合查看摘要或填写少量字段 |

## 表格和分页

分页器放在表格后。页面监听 `pageNumber` 和 `pageSize` 的变化并请求数据。搜索和重置从第一页开始，重试时刷新当前页。

将 `page.list` 传给 `p-table`，用 `@retry="reload"` 重试。设置 `:index-offset="(pageNumber - 1) * pageSize"` 可让序号跨页连续。用 `const Column = ElTableColumn<NoticeItem>` 可推导插槽中的 `row` 类型，完整示例见[通知列表](../apps/system/src/views/notice/index.vue)。

## 抽屉和弹窗

`PDrawer` 和 `PDialog` 都用 `v-model` 控制开关，`title` 传完整标题，`#footer` 放操作按钮。关闭后会销毁插槽内容。表单校验和保存逻辑由业务页面处理，见[通知表单](../apps/system/src/views/notice/detail.vue)。

```vue
<script setup lang="ts">
import { ref } from "vue";
import { ElButton } from "element-plus";
import { PDialog, PItem } from "@Pcomponents";

const open = ref(false);
const { getUserInfo } = window.$wujie!.props;
const user = getUserInfo();
</script>

<template>
  <el-button @click="open = true">查看账号</el-button>
  <p-dialog v-model="open" title="当前账号">
    <p-item label="姓名" view :text="user?.name" />
    <template #footer>
      <el-button @click="open = false">关闭</el-button>
    </template>
  </p-dialog>
</template>
```
