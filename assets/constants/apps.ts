import apps from "@Papps/apps.json" with { type: "json" };

export { apps };
export type AppInfo = (typeof apps)[number];

export interface MenuItem {
  key?: string;
  name: string;
  url?: string | null;
  icon?: string;
  hidden?: boolean;
  activeMenu?: string;
  children?: MenuItem[];
}
