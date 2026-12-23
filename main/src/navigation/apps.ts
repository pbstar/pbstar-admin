import { computed } from "vue";
import { useRoute, type LocationQuery } from "vue-router";
import { hasPermission } from "@/session";
import { appPath, readMenus } from "./menus";
import { apps } from "@Passets/constants/apps";
import { drawerPages } from "@/config/drawer";
import type { AppInfo, MenuItem } from "./config";

export interface NavItem extends MenuItem {
  id: string;
  children?: NavItem[];
}

const pagesByKey = new Map<
  string,
  { app: AppInfo; key: string; name: string; path: string; icon?: string }
>();

function buildMenu(app: AppInfo) {
  const { appKey } = app;
  const items = readMenus(appKey);
  if (!items) return;
  const pages = new Map<string, NavItem>();

  function build(item: MenuItem, parentIcon?: string): NavItem {
    const icon = item.icon ?? parentIcon;
    const node = {
      ...item,
      id: item.key ?? item.name,
      url: item.url && appPath(appKey, item.url),
      activeMenu: item.activeMenu && appPath(appKey, item.activeMenu),
      children: item.children?.map((child) => build(child, icon)),
    };
    if (item.url && item.key) {
      pages.set(item.url, node);
      pagesByKey.set(item.key, {
        app,
        key: item.key,
        name: item.name,
        path: item.url,
        icon,
      });
    }
    return node;
  }
  return { tree: items.map((item) => build(item)), pages };
}

const menus = new Map(apps.map((app) => [app.appKey, buildMenu(app)]));

export const visibleDrawerPages = computed(() =>
  drawerPages.flatMap((key) => {
    const page = pagesByKey.get(key);
    return page && hasPermission(key) ? [page] : [];
  }),
);

// 隐藏页也参与路由匹配和鉴权，业务参数不影响页面匹配。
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
