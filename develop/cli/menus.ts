import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import type { MenuItem } from "../../assets/utils/permission";
import { isAbsentExternal, root, type AppRecord } from "./registry";

export type Page = { appKey: string; key: string; url: string; name: string };

export function menuPages(appKey: string, dir: string, keys = new Set<string>()): Page[] {
  const file = join(dir, "src/menus.json");
  const items: MenuItem[] = JSON.parse(readFileSync(file, "utf8"));
  if (!Array.isArray(items)) throw Error(`${file} 须为菜单数组`);
  const paths = new Set<string>();
  function visit(item: MenuItem): Page[] {
    if (!item.name?.trim()) throw Error(`${file} 缺少名称`);
    if (item.children?.length && !item.url) return item.children.flatMap(visit);
    const { key, name, url } = item;
    if (!key || key === "all" || /[,\s]/.test(key) || keys.has(key)) throw Error(`${file} ${name} 权限键缺失、无效或重复 ${key}`);
    if (!url || !/^\/[\w-]+(?:\/[\w-]+)*$/.test(url) || paths.has(url) || item.children?.length) throw Error(`${file} ${name} 路径无效或重复 ${url}`);
    const page = join(dir, "src/modules", url.slice(1), "index.vue");
    if (!statSync(page, { throwIfNoEntry: false })?.isFile()) throw Error(`${file} 缺少页面 ${page}`);
    keys.add(key);
    paths.add(url);
    return [{ appKey, name, key, url }];
  }
  return items.flatMap(visit);
}

export function catalog(apps: AppRecord[]) {
  const keys = new Set<string>();
  return apps.filter(app => !isAbsentExternal(app)).flatMap(({ appKey }) =>
    menuPages(appKey, join(root, "apps", appKey), keys));
}
