import { createApp, h, shallowRef, type App, type VNode } from "vue";
import { ElConfigProvider } from "element-plus";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import "element-plus/dist/index.css";
import "@Passets/css/base.css";
import { bindSession } from "@Passets/request/session";
import type { MicroAppRuntime } from "@Pmain/micro/props";

let app: App | undefined;

function mount() {
  const wujie = window.$wujie!;
  const { onReady, onUnauthorized, ...businessProps } =
    wujie.props as MicroAppRuntime;
  // Wujie 每次挂载都会下发新参数，加载业务页面前只留下业务方法。
  wujie.props = businessProps;
  const page = shallowRef<VNode>();
  app = createApp({
    render: () => h(ElConfigProvider, { locale: zhCn }, () => page.value),
  });
  app.onUnmount(bindSession(onUnauthorized));
  app.mount("#root");

  // 只有宿主记录浏览器历史。切换过快时，旧页面即使下载完成也不再渲染。
  let latest = 0;
  onReady(async (path, query) => {
    const id = ++latest;
    const module = await import(`@/views/${path.slice(1)}/index.vue`);
    if (id !== latest) return;
    const props = Object.keys(query).length ? { key: id, query } : { key: id };
    page.value = h(module.default, props);
  });
}

if (window.$wujie) {
  window.__WUJIE_MOUNT = mount;
  window.__WUJIE_UNMOUNT = () => {
    app?.unmount();
    app = undefined;
  };
} else {
  document.body.textContent = "请从 PbstarAdmin 主应用访问";
}
