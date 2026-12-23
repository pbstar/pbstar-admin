import type { apps } from "@Passets/constants/apps";

export type AppInfo = (typeof apps)[number];

export interface MenuItem {
  key?: string;
  name: string;
  url?: string;
  icon?: string;
  isDrawer?: boolean;
  showInMenu?: boolean;
  activeMenu?: string;
  keepTab?: boolean;
  children?: MenuItem[];
}
