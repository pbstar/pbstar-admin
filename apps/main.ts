import { createApp, h, shallowRef, type App, type VNode } from "vue";
import { ElConfigProvider } from "element-plus";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import "element-plus/dist/index.css";
import "@Passets/css/base.css";
import { setUnauthorizedHandler } from "@Passets/request";

let app: App | undefined;

function mount() {
  const { onReady, onUnauthorized } = window.$wujie!.props;
  const page = shallowRef<VNode>();
  setUnauthorizedHandler(onUnauthorized);
  app = createApp({
    render: () => h(ElConfigProvider, { locale: zhCn }, () => page.value),
  });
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
