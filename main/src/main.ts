import { createApp } from "vue";
import { createPinia } from "pinia";
import ElementPlus from "element-plus";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import "element-plus/dist/index.css";
import "@Passets/css/base.css";

import { bus } from "wujie";
import App from "./App.vue";
import router from "./router";
import { permission } from "@Passets/directives/permission";
import { BUS_EVENTS } from "@Passets/stores/shared";
import { setUnauthorizedHandler } from "@Passets/request";
import { expireSession } from "@/session";

const expire = (version?: string) => expireSession(router, version);
setUnauthorizedHandler(expire);
bus.$on(BUS_EVENTS.UNAUTHORIZED, expire);

const app = createApp(App);
const mainPinia = createPinia();
app.use(ElementPlus, { locale: zhCn });
app.use(mainPinia);
app.use(router);
app.directive("permission", permission);
app.mount("#root");
