import {
  Avatar,
  Bell,
  Edit,
  Grid,
  House,
  Link,
  Menu,
  OfficeBuilding,
  PieChart,
  Setting,
  Tickets,
  User,
} from "@element-plus/icons-vue";

// JSON 配置和创建应用的 CLI 共用这份清单，避免按字符串索引整个图标库。
export const navIcons = new Map(
  Object.entries({
    Avatar,
    Bell,
    Edit,
    Grid,
    House,
    Link,
    Menu,
    OfficeBuilding,
    PieChart,
    Setting,
    Tickets,
    User,
  }),
);

export function navIcon(name?: string) {
  return navIcons.get(name ?? "") ?? Grid;
}
