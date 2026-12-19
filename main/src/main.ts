import { createApp } from "vue";
import { createPinia } from "pinia";
import "element-plus/dist/index.css";
import "@Passets/css/base.css";

import App from "./app.vue";
import router from "./router";
import { setUnauthorizedHandler } from "@Passets/request";
import { expireSession } from "@/session";

setUnauthorizedHandler((version) => expireSession(router, version));

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.mount("#root");
