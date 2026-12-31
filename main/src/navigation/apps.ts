import { computed } from "vue";
import { useRoute, type LocationQuery } from "vue-router";
import { hasPermission } from "@/session";
import { appPath, readMenus } from "./menus";
import { apps, type AppInfo, type MenuItem } from "@Papps/manifest";

export interface NavItem extends MenuItem {
  id: string;
  children?: NavItem[];
}

interface PanelPage {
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
  const panels: PanelPage[] = [];

  function build(items: MenuItem[], parentIcon?: string) {
    const tree: NavItem[] = [];
    for (const item of items) {
      const { key, name, url, activeMenu, children } = item;
      const icon = item.icon ?? parentIcon;
      // 面板页只在快捷面板中打开。
      if (item.isPanel) {
        if (key && url) panels.push({ app, key, name, path: url, icon });
        continue;
      }
      const node: NavItem = {
        ...item,
        id: key ?? name,
        url: url && appPath(app.appKey, url),
        children: children && build(children, icon),
      };
      if (url && key) pages.set(url, node);
      // 详情页保留独立路由和权限，侧栏和页签共用所属菜单。
      if (!activeMenu) tree.push(node);
    }
    return tree;
  }
  return { tree: build(source), pages, panels };
}

const menus = new Map(apps.map((app) => [app.appKey, buildMenu(app)]));
const panelPages = [...menus.values()].flatMap((menu) => menu?.panels ?? []);
export const visiblePanelPages = computed(() =>
  panelPages.filter((page) => hasPermission(page.key)),
);

export function resolvePageMenu(key: string, query: LocationQuery) {
  const menu = menus.get(key);
  if (!menu) return menus.has(key) ? "unavailable" : "unknown";
  const path = query[key];
  if (typeof path !== "string") return "unknown";
  const page = menu.pages.get(path);
  if (!page) return "unknown";
  if (!page.key || !hasPermission(page.key)) return "forbidden";
  if (!page.activeMenu) return page;

  // 只有详情权限时允许访问详情，但不提供未授权的列表入口。
  const target = menu.pages.get(page.activeMenu);
  return target?.key && hasPermission(target.key) ? target : null;
}

function navigation(app: AppInfo) {
  const names: string[] = [];
  let entry = "";

  function visible(items: NavItem[]) {
    const result: NavItem[] = [];
    for (const item of items) {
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
    navigationApps.value.find((app) => app.appKey === route.params.appKey),
  );
}
