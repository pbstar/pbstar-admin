import registry from "../../apps/apps.json" with { type: "json" };

export interface MenuItem {
  key?: string;
  name: string;
  url?: string | null;
  icon?: string;
  hidden?: boolean;
  activeMenu?: string;
  children?: MenuItem[];
}

export const apps = registry.map(
  ({ appKey, name, icon, group, devPort, proUrl }) => ({
    appKey,
    name,
    icon,
    group,
    devPort,
    proUrl,
  }),
);
export type AppInfo = (typeof apps)[number];

// 权限树使用完整列表，顶部入口只对有权限的应用进行分组。
export function groupApps<T extends AppInfo>(items: T[]) {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const entries = groups.get(item.group);
    if (entries) entries.push(item);
    else groups.set(item.group, [item]);
  }
  return groups;
}
