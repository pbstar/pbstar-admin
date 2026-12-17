import { createApp } from "vue";
import { createPinia } from "pinia";
import ElementPlus from "element-plus";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import "element-plus/dist/index.css";
import "@Passets/css/base.css";

import App from "./App.vue";
import router from "./router";
import { setUnauthorizedHandler } from "@Passets/request";
import { expireSession } from "@/session";

setUnauthorizedHandler(version => expireSession(router, version));

const app = createApp(App);
app.use(ElementPlus, { locale: zhCn });
app.use(createPinia());
app.use(router);
app.mount("#root");
