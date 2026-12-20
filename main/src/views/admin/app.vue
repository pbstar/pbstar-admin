<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { destroyApp, startApp } from "wujie";
import LayoutLoading from "@/components/layout/layout-loading.vue";
import AppLoadError from "@/components/layout/app-load-error.vue";
import { can, expireSession } from "@/session";
import { appPath } from "@/navigation/menus";

const route = useRoute();
const router = useRouter();
const container = ref<HTMLElement>();
const loading = ref(false);
const failed = ref(false);
const generation = ref(0);
// Wujie 会清理与实例同名的查询参数，实例名不能占用宿主的应用路由键。
const instanceName = (key: string) => `micro-${key}`;
// Mermaid 依赖原生脚本作用域，交给 iframe 直接加载。
const mermaidScript =
  /^https:\/\/unpkg\.com\/mermaid@[\d.]+\/dist\/mermaid\.min\.js$/;
const cached = new Set<string>();
let key = "";
let navigate: NavigatePage | undefined;
let request = 0;

function fail(error: unknown) {
  console.error(`子应用 ${key} 加载失败`, error);
  failed.value = true;
  loading.value = false;
}

async function showPage() {
  const { [key]: path, ...query } = route.query;
  if (!navigate || typeof path !== "string") return;
  const id = ++request;
  failed.value = false;
  loading.value = true;
  try {
    await navigate(path, query);
    if (id === request) loading.value = false;
  } catch (error) {
    if (id === request) fail(error);
  }
}

function dispose() {
  generation.value++;
  request++;
  if (key && !navigate) destroyApp(instanceName(key));
  navigate = undefined;
}

function mountProps(id: number): MicroAppProps {
  return {
    can,
    openPage(path, query) {
      if (generation.value === id) void router.push(appPath(key, path, query));
    },
    onUnauthorized: (version) => expireSession(router, version),
    onReady(open) {
      if (generation.value !== id) return;
      cached.add(instanceName(key));
      navigate = open;
      void showPage();
    },
  };
}

async function syncRoute() {
  const { appKey, appUrl } = route.meta;
  if (typeof appKey !== "string" || typeof appUrl !== "string") return;
  if (key === appKey && navigate) return showPage();
  if (key === appKey && loading.value) return;

  dispose();
  const id = generation.value;
  key = appKey;
  failed.value = false;
  loading.value = true;
  await nextTick();
  if (!container.value || generation.value !== id) return;
  await mountApp(appUrl, container.value, id);
}

function mountApp(appUrl: string, el: HTMLElement, id: number) {
  const onError = (error: unknown) => {
    if (id === generation.value && !failed.value) fail(error);
  };
  return startApp({
    name: instanceName(key),
    url: appUrl,
    el,
    // 用户正在等待页面，连续重排时浏览器可能一直不调度空闲回调。
    fiber: false,
    plugins: [{ jsIgnores: [mermaidScript] }],
    props: mountProps(id),
    loadError(url, error) {
      // 编辑器的可选 CDN 资源离线时，仍允许编辑和预览普通 Markdown。
      if (navigate && key === "example" && url.startsWith("https://unpkg.com/"))
        return;
      onError(error);
    },
  }).catch(onError);
}

watch(() => route.fullPath, syncRoute, { immediate: true });
onBeforeUnmount(() => {
  dispose();
  cached.forEach((name) => destroyApp(name));
});
</script>

<template>
  <div class="subapp-container">
    <div
      v-show="!failed"
      :key="generation"
      ref="container"
      class="subapp"
    ></div>
    <AppLoadError v-if="failed" @retry="syncRoute" />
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
