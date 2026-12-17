import { startMicroApp } from "@Passets/micro";
import menus from "./constants/menus";

startMicroApp(menus, {
  "example_list": () => import("@/views/list/index.vue"),
  "example_echarts": () => import("@/views/echarts/index.vue"),
  "example_editorMd": () => import("@/views/editorMd/index.vue"),
  "example_editorRt": () => import("@/views/editorRt/index.vue"),
  "example_bigScreen": () => import("@/views/bigScreen/index.vue"),
});
