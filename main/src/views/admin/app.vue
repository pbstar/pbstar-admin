<script setup lang="ts">
import { ref, watch, onUnmounted, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import { startApp, destroyApp, bus } from "wujie";
import useSharedStore, { BUS_EVENTS } from "@Passets/stores/shared";
import type { SharedStateSync } from "@Passets/stores/shared";
import LayoutLoading from "@/components/layout/LayoutLoading.vue";
import AppLoadError from "@/components/layout/AppLoadError.vue";
import { wujieErrorPatchPlugin } from "@/utils/wujiePatches";

const route = useRoute();
const router = useRouter();
const sharedStore = useSharedStore();

const subappContainer = ref<HTMLElement | null>(null);
const loadFailed = ref(false);
let currentKey = "";
const generation = ref(0);
const reusableApps = new Set<string>();
let mounted = false;
let scopedLoading = false;
const setLoading = (value: boolean) => sharedStore.patchSharedState({ isAppRouteLoading: value });

function dispose() {
  generation.value++;
  if (currentKey && (!mounted || loadFailed.value || !reusableApps.has(currentKey))) {
    reusableApps.delete(currentKey);
    destroyApp(currentKey);
  }
  mounted = false;
  scopedLoading = false;
  currentKey = "";
  setLoading(false);
}

function routeToChild() {
  const path = route.query[currentKey];
  if (mounted && typeof path === "string") {
    bus.$emit(BUS_EVENTS.SUBAPP_ROUTE_CHANGE, { appKey: currentKey, path });
  }
}

function restoreHostHistory() {
  // Wujie 重新挂载时会用空 state 改写同步参数，保留宿主当前历史项的位置和前后向地址。
  const state = router.options.history.state;
  if (window.history.state === null && state?.current === route.fullPath) {
    window.history.replaceState(state, "", router.resolve(route.fullPath).href);
  }
}

function mountHandlers(id: number, path: unknown) {
  const active = () => generation.value === id && !loadFailed.value;
  const onRouteLoading = (value: boolean) => {
    if (!active()) return;
    scopedLoading = true;
    setLoading(value);
  };
  const afterMount = (appWindow: Window) => {
    if (!active()) return;
    restoreHostHistory();
    mounted = true;
    // Wujie 在容器移除时卸载页面；有完整生命周期的应用下次可复用脚本、重新挂载和取数。
    if (typeof appWindow.__WUJIE_MOUNT === "function" && typeof appWindow.__WUJIE_UNMOUNT === "function") {
      reusableApps.add(currentKey);
    }
    if (!scopedLoading) setLoading(false);
    if (route.query[currentKey] !== path) routeToChild();
  };
  const fail = (error: unknown) => {
    if (!active()) return;
    restoreHostHistory();
    console.error(`子应用 ${currentKey} 加载失败`, error);
    loadFailed.value = true;
    setLoading(false);
  };
  return { onRouteLoading, afterMount, fail };
}

async function mountApp(key: string, url: string) {
  dispose();
  const id = generation.value;
  currentKey = key;
  loadFailed.value = false;
  setLoading(true);
  await nextTick();
  const el = subappContainer.value;
  if (!el || generation.value !== id) return;
  const path = route.query[key];
  const { onRouteLoading, afterMount, fail } = mountHandlers(id, path);
  try {
    await startApp({
      name: key, url, el, sync: true,
      plugins: [wujieErrorPatchPlugin],
      props: { path, sharedPinia: sharedStore, onRouteLoading },
      afterMount,
      loadError: (_url, error) => fail(error),
    });
  } catch (error) {
    fail(error);
  }
}

function syncRoute(retry = false) {
  const { appKey, appUrl } = route.meta;
  if (typeof appKey !== "string" || typeof appUrl !== "string") return;
  if (!retry && currentKey === appKey) routeToChild();
  else void mountApp(appKey, appUrl);
}

// 已发布的旧子应用仍发送无来源的 loading；新实例挂载期间由宿主独占遮罩。
function handleSharedSync(data: SharedStateSync) {
  if (data.userInfo !== undefined) sharedStore.patchSharedState({ userInfo: data.userInfo });
  if (mounted && !scopedLoading && data.isAppRouteLoading !== undefined) {
    setLoading(data.isAppRouteLoading);
  }
}

bus.$on(BUS_EVENTS.SHARED_STATE_SYNC, handleSharedSync);
watch(() => route.fullPath, () => syncRoute(), { immediate: true });
onUnmounted(() => {
  dispose();
  reusableApps.forEach(key => destroyApp(key));
  bus.$off(BUS_EVENTS.SHARED_STATE_SYNC, handleSharedSync);
});
</script>

<template>
  <div class="subapp-container">
    <div v-show="!loadFailed" :key="generation" ref="subappContainer" class="subapp"></div>
    <AppLoadError v-if="loadFailed" @retry="syncRoute(true)" />
    <LayoutLoading />
  </div>
</template>

<style scoped lang="scss">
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
