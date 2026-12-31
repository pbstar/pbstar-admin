import { createRouter, createWebHistory } from "vue-router";
import { apps } from "@Papps/manifest";
import { HOME_PATH } from "@/navigation/menus";
import { setupRouterGuards } from "./permission";

declare module "vue-router" {
  interface RouteMeta {
    activeMenu?: string;
    menuName?: string;
    loadError?: string;
  }
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      redirect: "/admin",
    },
    {
      path: "/login",
      component: () => import("@/views/login/index.vue"),
    },
    {
      path: "/admin",
      name: "admin",
      component: () => import("@/views/admin/index.vue"),
      redirect: HOME_PATH,
      children: [
        {
          path: "pHome",
          meta: { activeMenu: HOME_PATH },
          component: () => import("@/views/admin/home.vue"),
        },
        {
          path: "pUser",
          component: () => import("@/views/admin/user.vue"),
        },
        {
          path: ":appKey",
          component: () => import("@/components/layout/micro-app.vue"),
          props: ({ params, query }) => ({
            app: apps.find((app) => app.appKey === params.appKey),
            query,
          }),
        },
      ],
    },
    {
      path: "/403",
      component: () => import("@/views/error.vue"),
      props: { code: "403" },
    },
    {
      path: "/:pathMatch(.*)*",
      component: () => import("@/views/error.vue"),
    },
  ],
});

setupRouterGuards(router);

export default router;
