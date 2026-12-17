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
import { applyWujiePatches } from "@/utils/wujiePatches";
import { expireSession } from "@/session";

// 应用 wujie 运行时补丁（history.state 警告 + 子应用切换竞态未捕获异常降噪，幂等）
applyWujiePatches();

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
