import { computed, ref } from "vue";
import { defineStore } from "pinia";
import type { LocationQuery } from "vue-router";
import { can } from "@/session";
import { appPath, readMenus } from "./menus";
import { apps as appList, type AppInfo, type MenuItem } from "@Passets/constants/apps";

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
  return items.flatMap<Page>(item => item.url ? [{ ...item, url: item.url }] : pages(item.children ?? []));
}

function buildNavs(items: MenuItem[], appKey: string): NavItem[] {
  return items.map(item => ({
    ...item,
    id: item.key ?? item.name,
    url: item.url ? appPath(appKey, item.url) : null,
    children: item.children && buildNavs(item.children, appKey),
  }));
}

function visibleNavs(items: NavItem[]): NavItem[] {
  const result: NavItem[] = [];
  for (const item of items) {
    if (item.children?.length) {
      const children = visibleNavs(item.children);
      if (children.length) result.push({ ...item, children });
    } else if (item.url && item.key && can(item.key)) result.push(item);
  }
  return result;
}

const menus = new Map(appList.map(({ appKey }) => {
  const items = readMenus(appKey);
  return [appKey, items && buildNavs(items, appKey)];
}));

export const useAppsStore = defineStore("apps", () => {
  const appKey = ref("");
  const visibleApps = computed<AppItem[]>(() => appList.flatMap(app => {
    const navsTree = visibleNavs(menus.get(app.appKey) ?? []);
    if (!navsTree.length) return [];
    return [{ ...app, navsTree, navs: pages(navsTree) }];
  }));

  function access(key: string, query: LocationQuery) {
    const items = menus.get(key);
    if (!items) return "unavailable";
    const path = query[key];
    if (typeof path !== "string") return "unknown";
    const url = appPath(key, path);
    const app = visibleApps.value.find(item => item.appKey === key);
    if (app?.navs.some(nav => nav.url === url)) return "allowed";
    return pages(items).some(nav => nav.url === url) ? "forbidden" : "unknown";
  }

  const currentApp = computed(() => visibleApps.value.find(app => app.appKey === appKey.value) ?? null);
  return { appKey, visibleApps, currentApp, access };
});
