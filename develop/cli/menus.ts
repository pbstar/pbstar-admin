import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import type { MenuItem } from "../../assets/constants/apps";
import { root, type AppRecord } from "./registry";

type Page = { key: string; name: string };

export function menuPages(dir: string, keys = new Set<string>()): Page[] {
  const file = join(dir, "src/menus.json");
  const items: MenuItem[] = JSON.parse(readFileSync(file, "utf8"));
  if (!Array.isArray(items)) throw Error(`${file} 须为菜单数组`);
  const paths = new Map<string, MenuItem>();
  function visit(item: MenuItem): Page[] {
    if (!item.name?.trim()) throw Error(`${file} 缺少名称`);
    if (item.children?.length && !item.url) {
      if (item.hidden !== undefined || item.activeMenu !== undefined)
        throw Error(`${file} 分组不能配置 hidden 或 activeMenu`);
      return item.children.flatMap(visit);
    }
    const { key, name, url } = item;
    if (item.hidden !== undefined && typeof item.hidden !== "boolean")
      throw Error(`${file} ${name} hidden 须为布尔值`);
    if (!key || key === "all" || /[,\s]/.test(key) || keys.has(key))
      throw Error(`${file} ${name} 权限键缺失、无效或重复 ${key}`);
    if (
      !url ||
      !/^\/[\w-]+(?:\/[\w-]+)*$/.test(url) ||
      paths.has(url) ||
      item.children?.length
    )
      throw Error(`${file} ${name} 路径无效或重复 ${url}`);
    const page = join(dir, "src/views", url.slice(1), "index.vue");
    if (!statSync(page, { throwIfNoEntry: false })?.isFile())
      throw Error(`${file} 缺少页面 ${page}`);
    keys.add(key);
    paths.set(url, item);
    return [{ name, key }];
  }
  const pages = items.flatMap(visit);
  for (const { name, activeMenu } of paths.values()) {
    if (activeMenu === undefined) continue;
    const target = paths.get(activeMenu);
    if (!target || target.hidden)
      throw Error(
        `${file} ${name} activeMenu 须指向本应用的可见菜单 ${activeMenu}`,
      );
  }
  return pages;
}

export function validateMenus(apps: AppRecord[]) {
  const keys = new Set<string>();
  for (const { appKey } of apps) menuPages(join(root, "apps", appKey), keys);
}
