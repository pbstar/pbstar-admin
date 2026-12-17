# 共享组件 components

页面从 [@Pcomponents](index.ts) 按需导入组件。可以对照[通知列表](../apps/system/src/modules/notice/index.vue)和[详情表单](../apps/system/src/modules/notice/detail.vue)看完整用法。

| 组件 | 负责什么 | 页面自己处理什么 |
| --- | --- | --- |
| [p-title](base/p-title/index.vue) | 显示 `title` 和右侧操作区 | 在默认插槽放新增等按钮 |
| [p-search](base/p-search/index.vue) | 排列筛选字段，发出 `search`、`reset` | 绑定筛选值，重置条件和页码，发起查询 |
| [p-table](base/p-table/index.vue) | 表格滚动、加载状态、序号 | 传 `data` 和 `loading`，直接写 `el-table-column`，在表格下方放 `el-pagination` |
| [p-dialog](base/p-dialog/index.vue) | 抽屉、标题、取消和保存按钮 | 用 `v-model` 控制开关，传 `title` 和 `mode`，监听 `save` 完成校验与请求 |
| [p-item](base/p-item/index.vue) | 标签和字段布局 | 插槽中放输入控件，查看模式用 `show-text` 和 `text` 展示值 |
| [p-icon](base/p-icon/index.vue) | 显示 Element Plus 图标 | 传图标名，例如 `name="PieChart"` |

## 常见调整

- 表格需要滚动时，父容器要有明确高度。使用 [p-list-page](../assets/css/base.css) 布局，分页器放在表格后，`index-offset` 传 `(pageNumber - 1) * pageSize`。
- 抽屉模式可选 `add`、`edit`、`view`。详情加载期间设置 `save-disabled`，提交期间设置 `saving`。表单容器用 `p-form-fields` 将标签放在输入框上方。
- 登录验证码在 [p-verificationCode](more/p-verificationCode/index.vue)。403 和 404 共用[错误页](page/error.vue)，路由直接加载它。
