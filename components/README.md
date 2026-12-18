# 共享组件

从 [@Pcomponents](index.ts) 导入需要的组件。组件按 `组件名/index.vue` 存放在小写连字符目录中，JS 导入名用大驼峰（如 `PTitle`），模板标签用小写连字符（如 `<p-title>`）。列表参考[通知管理](../apps/system/src/views/notice/index.vue)，表单参考[通知详情](../apps/system/src/views/notice/detail.vue)。

| 组件 | 用法 |
| --- | --- |
| [p-title](p-title/index.vue) | 传 `title`，可用 `:icon="Bell"` 传入图标组件，默认插槽放操作按钮。 |
| [p-search](p-search/index.vue) | 插槽放筛选项，点击搜索或回车发出 `search`，点击重置发出 `reset`。条件和页码由页面更新。 |
| [p-table](p-table/index.vue) | 传 `data`、`loading`、`error`，监听 `retry`。默认带序号，插槽直接写 Element Plus 列。 |
| [p-drawer](p-drawer/index.vue) | 右侧抽屉，支持切换全屏，适合较长的表单。 |
| [p-dialog](p-dialog/index.vue) | 居中弹窗，可传 `width`，适合简短表单或摘要。 |
| [p-item](p-item/index.vue) | 传 `label`，`required` 标记必填。查看时传 `view` 和 `text`，空值显示短横线，保留换行和数字 0。 |

图标从 `@element-plus/icons-vue` 按需导入。标题和按钮直接传 `:icon="Bell"`，单独展示用 `<el-icon><Bell /></el-icon>`。

## 抽屉和弹窗

用 `v-model` 控制开关，`title` 传完整标题。页面通过 `#footer` 放置操作按钮，省略插槽时不显示底栏。示例见[用户列表](../apps/example/src/views/list/index.vue)。

```vue
<p-dialog v-model="open" title="用户详情">
  <p>{{ user.name }}</p>
  <template #footer>
    <el-button @click="open = false">关闭</el-button>
  </template>
</p-dialog>
```

## 布局和数据

- 普通页面使用 `p-page`。列表用 `p-list-page` 占满父容器，让表格单独滚动。分页器直接放在表格后，`index-offset` 传 `(pageNumber - 1) * pageSize`。
- 页面里的 `const Column = ElTableColumn<NoticeItem>` 给原生列指定行类型，插槽能直接得到带类型的 `row`。查询、分页、校验和增删改查都在业务文件中。
- 表单容器用 `p-form-fields` 将标签放在控件上方。特殊控件和布局可直接使用 Element Plus，参见[角色权限树](../apps/system/src/views/role/detail.vue)。
