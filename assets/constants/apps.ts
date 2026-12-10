import registry from "../../apps/apps.json" with { type: "json" };

export interface AppItem {
  name: string;
  appKey: string;
  icon: string;
}

export interface AppGroup {
  group: string;
  apps: AppItem[];
}

// 保持应用登记顺序，供选择器和系统权限树共用。
export const apps = registry.map(({ appKey, name, icon, group }) => ({
  appKey, name, icon, group,
}));

const groups = new Map<string, AppItem[]>();
for (const { group, ...item } of apps) {
  if (!groups.has(group)) groups.set(group, []);
  groups.get(group)!.push(item);
}

const appGroups: AppGroup[] = Array.from(groups, ([group, apps]) => ({ group, apps }));
export default appGroups;
