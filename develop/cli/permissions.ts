import { validatePermission, permissions } from "../mock/data/permission";
import { nextId } from "../mock/utils";
import type { Page } from "./menus";

export function missingPages(pages: Page[], records = permissions) {
  const ids = new Set<number>();
  for (const item of records) {
    if (ids.has(item.id)) throw Error(`重复的权限 ID ${item.id}`);
    ids.add(item.id);
    const error = validatePermission(item, records);
    if (error) throw Error(`${item.appKey} 权限 #${item.id} ${error}`);
  }
  return pages.filter(page => {
    const item = records.find(p => p.key === page.key);
    if (!item) return true;
    if (item.appKey !== page.appKey || item.type !== "menu") throw Error(`权限冲突 ${page.key}`);
    return false;
  });
}

export function addMissing(pages: Page[], records = permissions) {
  for (const { appKey, key, name } of missingPages(pages, records)) {
    let group = records.find(item => item.appKey === appKey && item.type === "group" && item.name === name);
    if (!group) {
      group = { id: nextId(records), appKey, type: "group", groupId: 0, key: "", name, remark: "" };
      records.push(group);
    }
    records.push({ id: nextId(records), appKey, type: "menu", groupId: group.id, key, name, remark: "" });
  }
}
