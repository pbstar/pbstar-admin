import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import type { AppInfo, MenuItem } from "@Pmain/navigation/config";
import { drawerPages } from "@Pmain/config/drawer";
import registry from "@Papps/apps.json" with { type: "json" };
import { root } from "./registry";

type Page = { key: string; name: string };

function validateOptions(file: string, item: MenuItem) {
  if (!item.name?.trim()) throw Error(`${file} 缺少名称`);
  if (item.children?.length) {
    for (const field of ["url", "showInMenu", "activeMenu", "keepTab"]) {
      if (field in item)
        throw Error(`${file} 分组 ${item.name} 不能配置 ${field}`);
    }
    return;
  }
  for (const field of ["showInMenu", "keepTab"] as const) {
    if (item[field] !== undefined && typeof item[field] !== "boolean")
      throw Error(`${file} ${item.name} ${field} 须为布尔值`);
  }
}

function validateActiveMenus(file: string, paths: Map<string, MenuItem>) {
  for (const { name, activeMenu } of paths.values()) {
    if (activeMenu === undefined) continue;
    const target = paths.get(activeMenu);
    if (!target || target.showInMenu === false)
      throw Error(
        `${file} ${name} activeMenu 须指向本应用的可见菜单 ${activeMenu}`,
      );
  }
}

export function menuPages(dir: string, keys = new Set<string>()): Page[] {
  const file = join(dir, "src/menus.json");
  const items: MenuItem[] = JSON.parse(readFileSync(file, "utf8"));
  if (!Array.isArray(items)) throw Error(`${file} 须为菜单数组`);
  const paths = new Map<string, MenuItem>();
  function visit(item: MenuItem): Page[] {
    validateOptions(file, item);
    if (item.children?.length) return item.children.flatMap(visit);
    const { key, name, url } = item;
    if (!key || key === "all" || /[,\s]/.test(key) || keys.has(key))
      throw Error(`${file} ${name} 权限键缺失、无效或重复 ${key}`);
    if (
      typeof url !== "string" ||
      !/^\/[\w-]+(?:\/[\w-]+)*$/.test(url) ||
      paths.has(url)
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
  validateActiveMenus(file, paths);
  return pages;
}

export function validateMenus(apps: AppInfo[]) {
  const keys = new Set<string>();
  for (const { appKey } of apps) menuPages(join(root, "apps", appKey), keys);
  // 单独构建子应用时，其他应用的菜单不在本次检查范围内。
  if (apps.length !== registry.length) return;
  if (new Set(drawerPages).size !== drawerPages.length)
    throw Error("抽屉页面配置中有重复的菜单 key");
  for (const key of drawerPages) {
    if (!keys.has(key)) throw Error(`抽屉页面未找到对应的菜单：${key}`);
  }
}
