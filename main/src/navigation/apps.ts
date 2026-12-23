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
  const { appKey } = app;
  const items = readMenus(appKey);
  if (!items) return;
  const pages = new Map<string, NavItem>();
  const drawers: DrawerPage[] = [];

  function build(item: MenuItem, parentIcon?: string): NavItem[] {
    const { key, name, url } = item;
    const icon = item.icon ?? parentIcon;
    // 抽屉页不进入侧栏和主工作区路由，隐藏的普通页仍可通过 openPage 访问。
    if (item.isDrawer) {
      if (key && url) drawers.push({ app, key, name, path: url, icon });
      return [];
    }
    const node = {
      ...item,
      id: key ?? name,
      url: url && appPath(appKey, url),
      activeMenu: item.activeMenu && appPath(appKey, item.activeMenu),
      children: item.children?.flatMap((child) => build(child, icon)),
    };
    if (url && key) pages.set(url, node);
    return [node];
  }
  const tree = items.flatMap((item) => build(item));
  return { tree, pages, drawers };
}

const menus = new Map(apps.map((app) => [app.appKey, buildMenu(app)]));

export const visibleDrawerPages = computed(() =>
  apps.flatMap(
    ({ appKey }) =>
      menus.get(appKey)?.drawers.filter(({ key }) => hasPermission(key)) ?? [],
  ),
);

// 业务参数不影响页面匹配。
export function resolvePage(key: string, query: LocationQuery) {
  const menu = menus.get(key);
  if (!menu) return "unavailable";
  const path = query[key];
  const page = typeof path === "string" && menu.pages.get(path);
  if (!page) return "unknown";
  return page.key && hasPermission(page.key) ? page : "forbidden";
}

function navigation(app: AppInfo) {
  const names: string[] = [];
  let entry = "";

  function visible(item: NavItem): NavItem[] {
    if (item.showInMenu === false) return [];
    if (item.children?.length) {
      const children = item.children.flatMap(visible);
      return children.length ? [{ ...item, children }] : [];
    }
    if (!item.url || !item.key || !hasPermission(item.key)) return [];
    entry ||= item.url;
    if (names.length < 2) names.push(item.name);
    return [item];
  }

  const tree = menus.get(app.appKey)?.tree.flatMap(visible) ?? [];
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
