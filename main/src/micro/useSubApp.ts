import { ref, watch, onUnmounted, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import { startApp, destroyApp, bus } from "wujie";
import useSharedStore, { BUS_EVENTS } from "@Passets/stores/shared";
import type { SharedStateSync } from "@Passets/stores/shared";

export function useSubApp() {
  const runtime = new SubApp();
  bus.$on(BUS_EVENTS.SHARED_STATE_SYNC, runtime.handleSharedSync);
  watch(() => runtime.route.fullPath, () => runtime.syncRoute(), { immediate: true });
  onUnmounted(() => {
    runtime.stop();
    bus.$off(BUS_EVENTS.SHARED_STATE_SYNC, runtime.handleSharedSync);
  });
  const { subappContainer, generation, loadFailed } = runtime;
  return { subappContainer, generation, loadFailed, syncRoute: () => runtime.syncRoute(true) };
}

class SubApp {
  route = useRoute();
  router = useRouter();
  sharedStore = useSharedStore();

  subappContainer = ref<HTMLElement | null>(null);
  loadFailed = ref(false);
  currentKey = "";
  generation = ref(0);
  reusableApps = new Set<string>();
  navigationId = 0;
  mounted = false;
  scopedLoading = false;
  setLoading(value: boolean) { this.sharedStore.isAppRouteLoading = value; }

  dispose() {
    this.generation.value++;
    if (this.currentKey && (!this.mounted || this.loadFailed.value || !this.reusableApps.has(this.currentKey))) {
      this.reusableApps.delete(this.currentKey);
      destroyApp(this.currentKey);
    }
    this.mounted = false;
    this.scopedLoading = false;
    this.currentKey = "";
    this.setLoading(false);
  }

  routeToChild() {
    const path = this.route.query[this.currentKey];
    if (this.mounted && typeof path === "string") {
      this.loadFailed.value = false;
      bus.$emit(BUS_EVENTS.SUBAPP_ROUTE_CHANGE, { appKey: this.currentKey, path, navigationId: ++this.navigationId });
    }
  }

  restoreHostHistory() {
    // Wujie 重新挂载时会用空 state 改写同步参数，保留宿主当前历史项的位置和前后向地址。
    const state = this.router.options.history.state;
    if (window.history.state === null && state?.current === this.route.fullPath) {
      window.history.replaceState(state, "", this.router.resolve(this.route.fullPath).href);
    }
  }

  mountHandlers(id: number, path: unknown) {
    const active = () => this.generation.value === id && !this.loadFailed.value;
    const onRouteLoading = (value: boolean, nav?: number) => {
      if (!active() || (nav !== undefined && nav !== this.navigationId)) return;
      this.scopedLoading = true;
      this.setLoading(value);
    };
    const afterMount = (appWindow: Window) => {
      if (!active()) return;
      this.finishMount(appWindow, path);
    };
    const fail = (error: unknown) => {
      if (!active()) return;
      this.restoreHostHistory();
      console.error(`子应用 ${this.currentKey} 加载失败`, error);
      this.loadFailed.value = true;
      this.setLoading(false);
    };
    const onRouteError = (nav: number, target: string, error: unknown) => {
      if (nav === this.navigationId && this.route.query[this.currentKey] === target) fail(error);
    };
    return { onRouteLoading, onRouteError, afterMount, fail };
  }

  finishMount(appWindow: Window, path: unknown) {
    this.restoreHostHistory();
    this.mounted = true;
    // Wujie 在容器移除时卸载页面；有完整生命周期的应用下次可复用脚本、重新挂载和取数。
    if (typeof appWindow.__WUJIE_MOUNT === "function" && typeof appWindow.__WUJIE_UNMOUNT === "function") {
      this.reusableApps.add(this.currentKey);
    }
    if (!this.scopedLoading) this.setLoading(false);
    if (this.route.query[this.currentKey] !== path) this.routeToChild();
  }

  async mountApp(key: string, url: string) {
    this.dispose();
    const id = this.generation.value;
    this.currentKey = key;
    this.loadFailed.value = false;
    this.setLoading(true);
    await nextTick();
    const el = this.subappContainer.value;
    if (!el || this.generation.value !== id) return;
    const path = this.route.query[key];
    const { onRouteLoading, onRouteError, afterMount, fail } = this.mountHandlers(id, path);
    try {
      await startApp({
        name: key, url, el, sync: true,
        // Mermaid 的全局构建依赖原生脚本作用域，交给 iframe 直接加载，避免 Wujie 包裹后丢失导出。
        plugins: [{ jsIgnores: [/^https:\/\/unpkg\.com\/mermaid@[\d.]+\/dist\/mermaid\.min\.js$/] }],
        props: {
          path, navigationId: ++this.navigationId, onRouteLoading, onRouteError,
          sharedPinia: { userInfo: this.sharedStore.userInfo && { ...this.sharedStore.userInfo } },
        },
        afterMount,
        loadError: (_url, error) => fail(error),
      });
    } catch (error) {
      fail(error);
    }
  }

  syncRoute(retry = false) {
    const { appKey, appUrl } = this.route.meta;
    if (typeof appKey !== "string" || typeof appUrl !== "string") return;
    if (this.currentKey === appKey && (this.mounted || (!retry && !this.loadFailed.value))) this.routeToChild();
    else void this.mountApp(appKey, appUrl);
  }

  // 已发布的旧子应用仍发送无来源的 loading；新实例挂载期间由宿主独占遮罩。
  handleSharedSync = (data: SharedStateSync) => {
    if (this.mounted && !this.scopedLoading && data.isAppRouteLoading !== undefined) {
      this.setLoading(data.isAppRouteLoading);
    }
  };

  stop() {
    this.dispose();
    this.reusableApps.forEach(key => destroyApp(key));
  }
}
