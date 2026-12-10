# 通知管理样板审核

基线为 `3146295`。两版使用同一组 36 条 mock 通知，以管理员身份在第 1 页显示 20 条。每组同时提供列表与同一条长通知的编辑抽屉原图。

| 窗口 | 侧栏 | 列表原图 | 编辑抽屉原图 |
| --- | --- | --- | --- |
| 1440×900 | 展开 | [改前](before/1440x900-expanded.png) · [改后](after/1440x900-expanded.png) | [改前](before/1440x900-expanded-edit.png) · [改后](after/1440x900-expanded-edit.png) |
| 1440×900 | 折叠 | [改前](before/1440x900-collapsed.png) · [改后](after/1440x900-collapsed.png) | [改前](before/1440x900-collapsed-edit.png) · [改后](after/1440x900-collapsed-edit.png) |
| 1280×720 | 展开 | [改前](before/1280x720-expanded.png) · [改后](after/1280x720-expanded.png) | [改前](before/1280x720-expanded-edit.png) · [改后](after/1280x720-expanded-edit.png) |
| 1280×720 | 折叠 | [改前](before/1280x720-collapsed.png) · [改后](after/1280x720-collapsed.png) | [改前](before/1280x720-collapsed-edit.png) · [改后](after/1280x720-collapsed-edit.png) |
| 1024×768 | 展开 | [改前](before/1024x768-expanded.png) · [改后](after/1024x768-expanded.png) | [改前](before/1024x768-expanded-edit.png) · [改后](after/1024x768-expanded-edit.png) |
| 1024×768 | 折叠 | [改前](before/1024x768-collapsed.png) · [改后](after/1024x768-collapsed.png) | [改前](before/1024x768-collapsed-edit.png) · [改后](after/1024x768-collapsed-edit.png) |

## 最窄窗口对照

左图为改前，右图为改后。

![列表前后对照](list-comparison.png)

![抽屉前后对照](drawer-comparison.png)

## 结果

- 保留 p-title、p-search、p-item、p-table、p-dialog 和 p-collapse。新增操作移到标题插槽；紧凑筛选及表格填满剩余空间均由通知页显式启用。
- 六种组合中，改前页面垂直溢出分别为 234、414、366 像素（对应三种窗口，两种侧栏状态相同）。改后均为 0，分页距工作区底部 12 像素，数据在表格内部滚动。
- 管理员三个操作的列宽从 200 缩至 138 像素，随可见操作数量调整。长通知抽屉沿用原有全屏、关闭和页脚插槽，六种组合都能直接看见保存按钮。
