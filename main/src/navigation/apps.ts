import { computed } from "vue";
import { useRoute, type LocationQuery } from "vue-router";
import { hasPermission } from "@/session";
import { appPath, readMenus } from "./menus";
import { apps } from "@Passets/constants/apps";
import type { AppInfo, MenuItem } from "./config";

export interface NavItem extends MenuItem {
  id: string;
  children?: NavItem[];
}

interface DrawerPage {
  app: AppInfo;
  key: string;
  name: string;
  path: string;
  icon?: string;
}

function buildMenu(app: AppInfo) {
  const source = readMenus(app.appKey);
  if (!source) return;
  const pages = new Map<string, NavItem>();
  const drawers: DrawerPage[] = [];

  function build(items: MenuItem[], parentIcon?: string) {
    const tree: NavItem[] = [];
    for (const item of items) {
      const { key, name, url, activeMenu, children } = item;
      const icon = item.icon ?? parentIcon;
      // 抽屉页只进入工作台。隐藏的普通页仍可通过 openPage 访问。
      if (item.isDrawer) {
        if (key && url) drawers.push({ app, key, name, path: url, icon });
        continue;
      }
      const node: NavItem = {
        ...item,
        id: key ?? name,
        url: url && appPath(app.appKey, url),
        activeMenu: activeMenu && appPath(app.appKey, activeMenu),
        children: children && build(children, icon),
      };
      if (url && key) pages.set(url, node);
      tree.push(node);
    }
    return tree;
  }
  return { tree: build(source), pages, drawers };
}

const menus = new Map(apps.map((app) => [app.appKey, buildMenu(app)]));
const drawerPages = [...menus.values()].flatMap((menu) => menu?.drawers ?? []);
export const visibleDrawerPages = computed(() =>
  drawerPages.filter((page) => hasPermission(page.key)),
);

// 业务参数不影响页面匹配。
export function resolvePage(key: string, query: LocationQuery) {
  const menu = menus.get(key);
  if (!menu) return "unavailable";
  const path = query[key];
  if (typeof path !== "string") return "unknown";
  const page = menu.pages.get(path);
  if (!page) return "unknown";
  return page.key && hasPermission(page.key) ? page : "forbidden";
}

function navigation(app: AppInfo) {
  const names: string[] = [];
  let entry = "";

  function visible(items: NavItem[]) {
    const result: NavItem[] = [];
    for (const item of items) {
      if (item.showInMenu === false) continue;
      if (item.children?.length) {
        const children = visible(item.children);
        if (children.length) result.push({ ...item, children });
        continue;
      }
      if (!item.url || !item.key || !hasPermission(item.key)) continue;
      if (!entry) entry = item.url;
      if (names.length < 2) names.push(item.name);
      result.push(item);
    }
    return result;
  }

  const tree = visible(menus.get(app.appKey)?.tree ?? []);
  return { ...app, tree, entry, summary: names.join(" · ") };
}

export type AppItem = ReturnType<typeof navigation>;
const navigationApps = computed(() => apps.map(navigation));
export const visibleApps = computed(() =>
  navigationApps.value.filter((app) => app.entry),
);

export function useCurrentApp() {
  const route = useRoute();
  return computed(() =>
    navigationApps.value.find((app) => app.appKey === route.meta.appKey),
  );
}
