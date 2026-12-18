import type { PermissionItem } from "@/api/permission";

export function can(key: string) {
  return window.$wujie?.props.can(key) ?? false;
}

export type PermissionRow = PermissionItem & { children?: PermissionItem[] };

export function permissionRows(items: PermissionItem[]): PermissionRow[] {
  const groups = new Map<
    number,
    PermissionItem & { children: PermissionItem[] }
  >();
  for (const item of items) {
    if (item.type === "group") groups.set(item.id, { ...item, children: [] });
  }
  // 按名称或类型筛选时，父组可能不在结果里，仍需展示命中的权限。
  const rows: PermissionRow[] = [];
  for (const item of items) {
    const parent = groups.get(item.groupId);
    if (parent) parent.children.push(item);
    else rows.push(groups.get(item.id) ?? item);
  }
  return rows;
}
