# 系统管理页面样式审核

通知管理对照的基线为 `3146295`。两版使用同一组 36 条 mock 通知，以管理员身份在第 1 页显示 20 条。每组同时提供列表与同一条长通知的编辑抽屉原图。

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

## 管理页面原图

下表均为 1024×768、侧栏展开。四页都检查了新增、编辑和查看三种状态的标题与操作按钮。

| 页面 | 列表 | 编辑抽屉 |
| --- | --- | --- |
| 用户管理 | [列表](system-pages/user-list.png) | [编辑抽屉](system-pages/user-edit.png) |
| 角色管理 | [列表](system-pages/role-list.png) | [编辑抽屉](system-pages/role-edit.png) |
| 权限管理 | [列表](system-pages/permission-list.png) | [编辑抽屉](system-pages/permission-edit.png) |
| 通知管理 | [列表](system-pages/notice-list.png) | [编辑抽屉](system-pages/notice-edit.png) |

## 布局与测量

- 四个列表共用标题操作区、紧凑筛选和表格内部滚动。权限管理保留应用树。编辑抽屉采用顶部字段标签和固定操作区，查看时只显示关闭按钮。
- 六种组合中，改前页面垂直溢出分别为 234、414、366 像素（对应三种窗口，两种侧栏状态相同）。改后均为 0，分页距工作区底部 12 像素，数据在表格内部滚动。
- 管理员三个操作的列宽从 200 缩至 138 像素，随可见操作数量调整。长通知抽屉沿用原有全屏、关闭和页脚插槽，六种组合都能直接看见保存按钮。
