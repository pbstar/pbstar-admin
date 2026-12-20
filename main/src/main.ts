import { createApp } from "vue";
import "element-plus/dist/index.css";
import "@Passets/css/base.css";

import App from "./app.vue";
import router from "./router";
import { setUnauthorizedHandler } from "@Passets/request";
import { expireSession } from "@/session";

setUnauthorizedHandler((version) => expireSession(router, version));

createApp(App).use(router).mount("#root");
