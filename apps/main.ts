import { h } from "vue";
import { createRouter, createWebHistory, RouterView, type RouteRecordRaw } from "vue-router";
import type { MenuItem } from "@Passets/utils/permission";
import { createMicroApp } from "@Passets/micro/appInit";
import { useMicroApp } from "@Passets/micro/useMicroApp";

import menus from "@/menus.json";

function routesFor(items: MenuItem[]): RouteRecordRaw[] {
  return items.flatMap<RouteRecordRaw>(item => {
    if (item.children?.length) return routesFor(item.children);
    if (!item.url || !item.key) throw Error(`菜单配置不完整：${item.name}`);
    const page = item.url.slice(1);
    return [{ path: item.url, name: item.key, component: () => import(`@/modules/${page}/index.vue`) }];
  });
}

const routes = routesFor(menus);
routes.push({ path: "/:pathMatch(.*)*", component: () => import("@Pcomponents/page/error.vue") });
const router = createRouter({ history: createWebHistory(), routes });
createMicroApp({
  setup() {
    useMicroApp();
    return () => h(RouterView);
  },
}, [router]);
