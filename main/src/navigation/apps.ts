import { computed } from "vue";
import { defineStore } from "pinia";
import { useRoute, type LocationQuery } from "vue-router";
import { can } from "@/session";
import { appPath, readMenus } from "./menus";
import {
  apps as appList,
  type AppInfo,
  type MenuItem,
} from "@Passets/constants/apps";

export interface NavItem extends MenuItem {
  id: string;
  url: string | null;
  children?: NavItem[];
}

type Page = NavItem & { url: string };
export interface AppItem extends AppInfo {
  navs: Page[];
  navsTree: NavItem[];
}

function pages(items: NavItem[]): Page[] {
  return items.flatMap<Page>((item) =>
    item.url ? [{ ...item, url: item.url }] : pages(item.children ?? []),
  );
}

function buildNavs(items: MenuItem[], appKey: string): NavItem[] {
  return items.map((item) => ({
    ...item,
    id: item.key ?? item.name,
    url: item.url ? appPath(appKey, item.url) : null,
    activeMenu: item.activeMenu && appPath(appKey, item.activeMenu),
    children: item.children && buildNavs(item.children, appKey),
  }));
}

function visibleNavs(items: NavItem[]): NavItem[] {
  const result: NavItem[] = [];
  for (const item of items) {
    if (item.hidden) continue;
    if (item.children?.length) {
      const children = visibleNavs(item.children);
      if (children.length) result.push({ ...item, children });
    } else if (item.url && item.key && can(item.key)) result.push(item);
  }
  return result;
}

const menus = new Map(
  appList.map(({ appKey }) => {
    const items = readMenus(appKey);
    const tree = items && buildNavs(items, appKey);
    return [appKey, tree && { tree, pages: pages(tree) }];
  }),
);

// 隐藏页也参与路由匹配和鉴权，业务参数不影响页面匹配。
export function resolvePage(key: string, query: LocationQuery) {
  const menu = menus.get(key);
  if (!menu) return "unavailable";
  const path = query[key];
  if (typeof path !== "string") return "unknown";
  const url = appPath(key, path);
  const page = menu.pages.find((item) => item.url === url);
  if (!page) return "unknown";
  return page.key && can(page.key) ? page : "forbidden";
}

export const useAppsStore = defineStore("apps", () => {
  const route = useRoute();
  const apps = computed<AppItem[]>(() =>
    appList.map((app) => {
      const navsTree = visibleNavs(menus.get(app.appKey)?.tree ?? []);
      return { ...app, navsTree, navs: pages(navsTree) };
    }),
  );
  const visibleApps = computed(() =>
    apps.value.filter((app) => app.navs.length),
  );
  const currentApp = computed(() =>
    apps.value.find((app) => app.appKey === route.meta.appKey),
  );
  return { visibleApps, currentApp };
});
