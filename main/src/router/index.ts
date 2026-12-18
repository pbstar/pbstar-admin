import { createRouter, createWebHistory } from "vue-router";
import type { RouteRecordRaw } from "vue-router";
import apps from "../../../apps/apps.json" with { type: "json" };
import { HOME_PATH } from "@/navigation/menus";
import { setupRouterGuards } from "./permission";

const appsRouter: RouteRecordRaw[] = apps.map(
  ({ appKey, devPort, proUrl }) => ({
    path: appKey,
    name: "admin_" + appKey,
    component: () => import("@/views/admin/app.vue"),
    meta: {
      appKey,
      appUrl: import.meta.env.DEV ? `http://localhost:${devPort}/` : proUrl,
    },
  }),
);

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      name: "index",
      redirect: "/admin",
    },
    {
      path: "/login",
      name: "login",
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
          name: "admin_pHome",
          component: () => import("@/views/admin/home.vue"),
        },
        {
          path: "pUser",
          name: "admin_pUser",
          meta: { pageTitle: "个人资料" },
          component: () => import("@/views/admin/user.vue"),
        },
        ...appsRouter,
      ],
    },
    {
      path: "/403",
      name: "403",
      component: () => import("@/views/error.vue"),
      props: { code: "403" },
    },
    {
      path: "/:pathMatch(.*)*",
      name: "notFound",
      component: () => import("@/views/error.vue"),
    },
  ],
});

setupRouterGuards(router);

export default router;
