import { createApp } from "vue";
import { createPinia } from "pinia";
import type { Component, Plugin } from "vue";
import ElementPlus from "element-plus";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import "element-plus/dist/index.css";
import "@Passets/css/base.css";
import { permission } from "@Passets/directives/permission";

export function createMicroApp(App: Component, useList: Plugin[] = []) {
  let instance: ReturnType<typeof createApp> | undefined;
  if (!window.__POWERED_BY_WUJIE__) {
    document.body.textContent = "PbstarAdmin 子应用依赖父应用，不能独立运行！";
    return;
  }
  window.__WUJIE_MOUNT = () => {
    const app = createApp(App);
    instance = app;
    app.use(ElementPlus, { locale: zhCn });
    app.use(createPinia());
    useList.forEach(plugin => app.use(plugin));
    app.directive("permission", permission);
    app.mount("#root");
  };
  window.__WUJIE_UNMOUNT = () => {
    instance?.unmount();
    instance = undefined;
  };
}
