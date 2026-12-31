import { createApp } from "vue";
import "element-plus/dist/index.css";
import "@Passets/css/base.css";

import App from "./app.vue";
import router from "./router";
import { bindSession } from "@Passets/request/session";
import { expireSession } from "@/session";

bindSession((version) => expireSession(router, version));

createApp(App).use(router).mount("#root");
