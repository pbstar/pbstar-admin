import { computed, ref } from "vue";
import { defineStore } from "pinia";
import type { LocationQuery } from "vue-router";
import { filterMenuTree } from "@Passets/utils/permission";
import type { MenuItem } from "@Passets/utils/permission";
import useSharedStore from "@Passets/stores/shared";
import { appPath, readMenus } from "./menus";
import { apps as appList, type AppInfo } from "@Passets/constants/apps";

/** 导航项（菜单/历史记录共用结构，树形，id 为权限 key） */
export interface NavItem extends MenuItem {
  id: string; // item.key ?? item.name（el-menu index 用）
  url: string | null; // 覆盖为完整地址 /admin/{key}?{key}=...
  children?: NavItem[]; // 覆盖为 NavItem[]
}

/** 应用信息 */
export interface AppItem extends AppInfo {
  navs: NavItem[]; // 扁平化的可见导航项（供按 url 查找的场景使用）
  navsTree: NavItem[]; // 权限过滤后的菜单树（供侧边栏渲染）
}

/** 递归展开菜单树为扁平数组（保留 children 引用无关字段） */
function flattenNavs(items: NavItem[]): NavItem[] {
  return items.flatMap((item) => [
    item,
    ...(item.children ? flattenNavs(item.children) : []),
  ]);
}

function buildNavs(items: MenuItem[], appKey: string): NavItem[] {
  return items.map(item => ({
    id: item.key ?? item.name,
    name: item.name,
    icon: item.icon || "",
    url: item.url ? appPath(appKey, item.url) : null,
    children: item.children && buildNavs(item.children, appKey),
  }));
}

const menus = new Map(appList.map(app => [app.appKey, readMenus(app.appKey)]));

export const useAppsStore = defineStore("apps", () => {
  const appKey = ref("");
  const shared = useSharedStore();
  const visibleApps = computed<AppItem[]>(() => appList.flatMap(app => {
    const permissions = shared.userInfo?.permissions;
    const visible = filterMenuTree(menus.get(app.appKey) ?? [], permissions);
    if (!visible.length) return [];
    const navsTree = buildNavs(visible, app.appKey);
    return [{ ...app, navsTree, navs: flattenNavs(navsTree) }];
  }));

  function access(key: string, query: LocationQuery) {
    const items = menus.get(key);
    if (!items) return "unavailable";
    const path = query[key];
    if (typeof path !== "string") return "unknown";
    const url = appPath(key, path);
    const app = visibleApps.value.find(item => item.appKey === key);
    if (app?.navs.some(nav => nav.url === url)) return "allowed";
    return flattenNavs(buildNavs(items, key)).some(nav => nav.url === url) ? "forbidden" : "unknown";
  }

  const currentApp = computed(() => visibleApps.value.find(app => app.appKey === appKey.value) ?? null);
  return { appKey, visibleApps, currentApp, access };
});
