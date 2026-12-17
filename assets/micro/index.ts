import { h, type Component } from "vue";
import { createRouter, createWebHistory, RouterView, type RouteRecordRaw } from "vue-router";
import type { MenuItem } from "../utils/permission";
import { createMicroApp } from "./appInit";
import { useMicroApp } from "./useMicroApp";

type Page = () => Promise<{ default: Component }>;
type MenuKey<T> = T extends { children: (infer Child)[] } ? MenuKey<Child> : T extends { key: infer K extends string } ? K : never;

function routesFor(items: MenuItem[], pages: Record<string, Page>): RouteRecordRaw[] {
  return items.flatMap<RouteRecordRaw>(item => {
    if (item.children?.length) return routesFor(item.children, pages);
    if (!item.url || !item.key || !pages[item.key]) throw Error(`菜单缺少对应页面：${item.name}`);
    return [{ path: item.url, name: item.key, component: pages[item.key] }];
  });
}

export function startMicroApp<T extends MenuItem>(menus: T[], pages: Record<MenuKey<T>, Page>) {
  const routes = routesFor(menus, pages);
  routes.push({ path: "/:pathMatch(.*)*", component: () => import("@Pcomponents/page/error.vue") });
  const router = createRouter({ history: createWebHistory(), routes });
  createMicroApp({
    setup() {
      useMicroApp();
      return () => h(RouterView);
    },
  }, [router]);
}
