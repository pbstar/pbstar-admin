<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  ref,
  useTemplateRef,
  watch,
} from "vue";
import { useRouter, type LocationQuery } from "vue-router";
import { bus, clearAssetsCache, destroyApp, startApp } from "wujie";
import LayoutLoading from "@/components/layout/layout-loading.vue";
import AppLoadError from "@/components/layout/app-load-error.vue";
import { hasPermission, expireSession, getUserInfo } from "@/session";
import { appPath } from "@/navigation/menus";
import type { AppInfo } from "@/navigation/config";
import { emitEvent, onEvent, OPEN_DRAWER, OPEN_PAGE } from "@/micro/events";
import { apps } from "@Passets/constants/apps";
import type {
  AppEventHandler,
  MicroAppRuntime,
  NavigatePage,
} from "@/micro/props";

const props = defineProps<{
  app: AppInfo;
  query: LocationQuery;
  isDrawer?: boolean;
}>();
const router = useRouter();
const appUrl = computed(() =>
  import.meta.env.DEV
    ? `http://localhost:${props.app.devPort}/`
    : props.app.proUrl,
);
const container = useTemplateRef("container");
const loading = ref(false);
const errorMessage = ref("");
// 切换子应用时重建挂载容器，并使旧应用的异步回调失效。
const mountVersion = ref(0);
// 同一个应用可同时在两处运行，实例名也要避开宿主的路由参数名。
const instanceName = (key: string) =>
  `${props.isDrawer ? "drawer" : "micro"}-${key}`;
// Mermaid 依赖原生脚本作用域，交给 iframe 直接加载。
const mermaidScript =
  /^https:\/\/unpkg\.com\/mermaid@[\d.]+\/dist\/mermaid\.min\.js$/;
const cached = new Set<string>();
const subscriptions = new Set<() => void>();
let key = "";
let navigate: NavigatePage | undefined;
let request = 0;
let loadTimer: number | undefined;

function fail(error: unknown, message = "子应用加载失败") {
  console.error(`子应用 ${key} 加载失败`, error);
  errorMessage.value = message;
  loading.value = false;
  // 站点默认页也可能被 Wujie 缓存，重试时需要重新获取入口。
  clearAssetsCache(appUrl.value);
  dispose();
}

function resetPage() {
  subscriptions.forEach((off) => off());
  subscriptions.clear();
  return ++request;
}

async function showPage() {
  const { [key]: path, ...query } = props.query;
  if (!navigate || typeof path !== "string") return;
  const id = resetPage();
  try {
    await navigate(path, query);
    if (id !== request) return;
    clearTimeout(loadTimer);
    loading.value = false;
  } catch (error) {
    if (id === request) fail(error);
  }
}

function dispose() {
  clearTimeout(loadTimer);
  mountVersion.value++;
  resetPage();
  if (key && (!navigate || errorMessage.value)) {
    const name = instanceName(key);
    cached.delete(name);
    void destroyApp(name);
  }
  key = "";
  navigate = undefined;
}

function subscribe(name: string, handler: AppEventHandler) {
  const off = onEvent(name, handler);
  subscriptions.add(off);
  return () => {
    subscriptions.delete(off);
    off();
  };
}

function mountProps(id: number): MicroAppRuntime {
  const active = () => mountVersion.value === id;
  return {
    getUserInfo: () => (active() ? getUserInfo() : null),
    hasPermission,
    openDrawer(page) {
      if (!active()) return;
      bus.$emit(OPEN_DRAWER, page && { ...page, appKey: page.appKey ?? key });
    },
    openPage({ path, appKey = key, query }) {
      if (!active()) return;
      if (props.isDrawer) bus.$emit(OPEN_PAGE);
      const known = apps.some((app) => app.appKey === appKey);
      void router.push(known ? appPath(appKey, path, query) : "/404");
    },
    emitEvent(name, payload) {
      if (active()) emitEvent(name, payload);
    },
    onEvent: (name, handler) =>
      active() ? subscribe(name, handler) : () => {},
    onUnauthorized: (version) => expireSession(router, version),
    onReady(open) {
      if (!active()) return;
      cached.add(instanceName(key));
      navigate = open;
      void showPage();
    },
  };
}

async function loadPage() {
  const { appKey } = props.app;
  if (key === appKey && !navigate) return;
  if (key && key !== appKey) dispose();

  key = appKey;
  errorMessage.value = "";
  loading.value = true;
  clearTimeout(loadTimer);
  loadTimer = window.setTimeout(() => {
    fail("等待页面就绪超过 10 秒", "子应用加载超时");
  }, 10_000);
  if (navigate) return showPage();

  const id = mountVersion.value;
  await nextTick();
  if (!container.value || mountVersion.value !== id) return;
  await mountApp(container.value, id);
}

function mountApp(el: HTMLElement, id: number) {
  const onError = (error: unknown) => {
    if (id === mountVersion.value) fail(error);
  };
  // 公共入口在挂载时同步调用 onReady，普通 HTML 不会。
  const checkReady = () => {
    if (!navigate) onError(new Error("子应用未调用 onReady"));
  };
  // 无脚本的默认页可能让 startApp 一直等待，在脚本队列末尾也检查一次。
  const jsAfterLoaders = [{ callback: checkReady }];
  return startApp({
    name: instanceName(key),
    url: appUrl.value,
    el,
    // 用户正在等待页面，连续重排时浏览器可能一直不调度空闲回调。
    fiber: false,
    plugins: [{ jsIgnores: [mermaidScript], jsAfterLoaders }],
    props: mountProps(id),
    loadError(url, error) {
      // 编辑器的可选 CDN 资源离线时，仍允许编辑和预览普通 Markdown。
      if (navigate && key === "example" && url.startsWith("https://unpkg.com/"))
        return;
      onError(error);
    },
  })
    .then(checkReady)
    .catch(onError);
}

watch([() => props.app, () => props.query], loadPage, { immediate: true });
onBeforeUnmount(() => {
  dispose();
  cached.forEach((name) => destroyApp(name));
});
</script>

<template>
  <div class="subapp-container">
    <div
      v-show="!errorMessage"
      :key="mountVersion"
      ref="container"
      class="subapp"
    ></div>
    <AppLoadError
      v-if="errorMessage"
      :message="errorMessage"
      @retry="loadPage"
    />
    <LayoutLoading v-if="loading" />
  </div>
</template>

<style scoped>
.subapp-container {
  width: 100%;
  height: 100%;
  position: relative;
  /* 加载遮罩只覆盖子应用，避免挡住顶部应用切换菜单。 */
  isolation: isolate;
  overflow: hidden;
}

.subapp {
  width: 100%;
  height: 100%;
  border: none;
  outline: none;
}
</style>
