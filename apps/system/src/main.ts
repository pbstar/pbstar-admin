import { startMicroApp } from "@Passets/micro";
import menus from "./constants/menus";

startMicroApp(menus, {
  "system_user": () => import("@/modules/user/index.vue"),
  "system_role": () => import("@/modules/role/index.vue"),
  "system_permission": () => import("@/modules/permission/index.vue"),
  "system_notice": () => import("@/modules/notice/index.vue"),
});
