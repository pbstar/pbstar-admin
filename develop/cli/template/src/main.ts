import { startMicroApp } from "@Passets/micro";
import menus from "./constants/menus";

startMicroApp(menus, {
  "app-template-package-name_list": () => import("@/views/list/index.vue"),
});
