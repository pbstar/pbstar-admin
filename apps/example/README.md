# 示例应用 example

要参考后台列表，先打开[用户列表](src/modules/list/index.vue)。它使用示例人员数据，和系统应用里可登录的用户账号分开维护。

| [菜单](src/menus.json) | 页面入口 | 适合参考的改法 |
| --- | --- | --- |
| 用户列表 `/list` | [列表](src/modules/list/index.vue) · [表单](src/modules/list/detail.vue) | 搜索、分页、增删改查。请求在 [api.ts](src/modules/list/api.ts)，字段在 [types.ts](src/modules/list/types.ts)，下拉选项在 [options.ts](src/modules/list/options.ts)。 |
| 图表 `/echarts` | [图表页](src/modules/echarts/index.vue) | 编辑各张图的 ECharts 配置和排列。 |
| 数据大屏 `/bigScreen` | [大屏页](src/modules/bigScreen/index.vue) | 调整 FitView 缩放容器、图表位置和[背景图](src/assets/imgs)。 |
| Markdown 编辑器 `/editorMd` | [Markdown 页](src/modules/editorMd/index.vue) | 调整 `MdEditor` 的初始内容和工具栏。 |
| 富文本编辑器 `/editorRt` | [富文本页](src/modules/editorRt/index.vue) | 查看 wangEditor 的工具栏、内容绑定和卸载清理。 |

## 数据从哪里来

- 列表的 `initTable` 把筛选条件和分页参数传给 `getPersonList`，请求 `/example/person/getList`。本地演示数据在 [person.ts](../../develop/mock/data/person.ts)。
- 图表和大屏共用[示例数据](src/constants/charts.ts)。新增图表类型时在 [Chart.vue](src/components/Chart.vue) 注册所需模块。这个组件在挂载时设置图表，监听容器尺寸，卸载时释放实例。
- 两个编辑器只在页面内维护内容。接入保存功能时，在对应业务目录添加接口和保存操作。
