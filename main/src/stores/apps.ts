import { computed, ref, shallowRef } from "vue";
import { defineStore } from "pinia";
import type { LocationQuery } from "vue-router";
import { filterMenuTree } from "@Passets/utils/permission";
import type { MenuItem } from "@Passets/utils/permission";
import useSharedStore from "@Passets/stores/shared";
import { appPath, loadAppMenus } from "@/utils/appMenus";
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

function useAppMenus() {
  const menus = shallowRef(new Map<string, MenuItem[]>());
  let loading: Promise<void> | undefined;

  function loadMenus() {
    if (loading) return loading;
    const missing = appList.filter(app => !menus.value.has(app.appKey));
    if (!missing.length) return;
    loading = Promise.all(missing.map(async ({ appKey }) =>
      [appKey, await loadAppMenus(appKey)] as const,
    )).then(entries => {
      const next = new Map(menus.value);
      for (const [key, items] of entries) {
        if (items.length) next.set(key, items);
      }
      menus.value = next;
    }).finally(() => { loading = undefined; });
    return loading;
  }

  return { menus, loadMenus };
}

export const useAppsStore = defineStore("apps", () => {
  const appKey = ref("");
  const { menus, loadMenus } = useAppMenus();
  const shared = useSharedStore();
  const visibleApps = computed<AppItem[]>(() => appList.flatMap(app => {
    const permissions = shared.userInfo?.permissions;
    const visible = filterMenuTree(menus.value.get(app.appKey) ?? [], permissions);
    if (!visible.length) return [];
    const navsTree = buildNavs(visible, app.appKey);
    return [{ ...app, navsTree, navs: flattenNavs(navsTree) }];
  }));

  function hasAppNav(key: string, query: LocationQuery) {
    const path = query[key];
    if (typeof path !== "string") return false;
    const url = appPath(key, path);
    return visibleApps.value.find(app => app.appKey === key)?.navs.some(nav => nav.url === url);
  }

  const currentApp = computed(() => visibleApps.value.find(app => app.appKey === appKey.value) ?? null);
  return { appKey, visibleApps, currentApp, loadMenus, hasAppNav };
});
