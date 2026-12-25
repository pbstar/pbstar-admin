import apps from "./apps.json" with { type: "json" };

export { apps };

export type AppInfo = (typeof apps)[number];

export interface MenuItem {
  key?: string;
  name: string;
  url?: string;
  icon?: string;
  isPanel?: boolean;
  showInMenu?: boolean;
  activeMenu?: string;
  keepTab?: boolean;
  children?: MenuItem[];
}
