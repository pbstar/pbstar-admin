import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import type { AppInfo, MenuItem } from "@Pmain/navigation/config";
import { root } from "./registry";

type Page = { key: string; name: string };
const workspaceFields = ["showInMenu", "activeMenu", "keepTab"];

function validateOptions(file: string, item: MenuItem) {
  if (typeof item?.name !== "string" || !item.name.trim())
    throw Error(`${file} 缺少名称`);
  if (item.children !== undefined && !Array.isArray(item.children))
    throw Error(`${file} ${item.name} children 须为菜单数组`);
  for (const field of ["isDrawer", "showInMenu", "keepTab"] as const) {
    if (item[field] !== undefined && typeof item[field] !== "boolean")
      throw Error(`${file} ${item.name} ${field} 须为布尔值`);
  }
  const group = item.children?.length;
  if (!group && !item.isDrawer) return;
  const fields = group
    ? ["url", "isDrawer", ...workspaceFields]
    : workspaceFields;
  const conflict = fields.find((field) => field in item);
  if (conflict)
    throw Error(
      `${file} ${group ? "分组" : "抽屉页"} ${item.name} 不能配置 ${conflict}`,
    );
}

function validateActiveMenus(file: string, paths: Map<string, MenuItem>) {
  for (const { name, activeMenu } of paths.values()) {
    if (activeMenu === undefined) continue;
    const target = paths.get(activeMenu);
    if (!target || target.isDrawer || target.showInMenu === false)
      throw Error(
        `${file} ${name} activeMenu 须指向本应用的可见菜单 ${activeMenu}`,
      );
  }
}

function readPages(file: string) {
  const items: MenuItem[] = JSON.parse(readFileSync(file, "utf8"));
  if (!Array.isArray(items)) throw Error(`${file} 须为菜单数组`);
  const pages: MenuItem[] = [];
  function visit(item: MenuItem) {
    validateOptions(file, item);
    if (item.children?.length) item.children.forEach(visit);
    else pages.push(item);
  }
  items.forEach(visit);
  return pages;
}

export function menuPages(dir: string, keys = new Set<string>()): Page[] {
  const file = join(dir, "src/menus.json");
  const paths = new Map<string, MenuItem>();
  const pages: Page[] = [];
  for (const item of readPages(file)) {
    const { key, name, url } = item;
    if (
      typeof key !== "string" ||
      !key ||
      key === "all" ||
      /[,\s]/.test(key) ||
      keys.has(key)
    )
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
    pages.push({ name, key });
  }
  validateActiveMenus(file, paths);
  return pages;
}

export function validateMenus(apps: AppInfo[]) {
  const keys = new Set<string>();
  for (const { appKey } of apps) menuPages(join(root, "apps", appKey), keys);
}
