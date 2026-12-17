import { createRouter, createWebHistory } from "vue-router";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/permission",
      name: "permission",
      component: () => import("@/modules/permission/index.vue"),
    },
    {
      path: "/user",
      name: "user",
      component: () => import("@/modules/user/index.vue"),
    },
    {
      path: "/role",
      name: "role",
      component: () => import("@/modules/role/index.vue"),
    },
    {
      path: "/notice",
      name: "notice",
      component: () => import("@/modules/notice/index.vue"),
    },
    {
      path: "/:pathMatch(.*)*",
      name: "notFound",
      component: () => import("@Pcomponents/page/error.vue"),
    },
  ],
});

export default router;
