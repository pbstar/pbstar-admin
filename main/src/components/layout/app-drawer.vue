<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  ref,
  shallowRef,
  useTemplateRef,
  watch,
} from "vue";
import { useRouter, type LocationQuery } from "vue-router";
import { bus } from "wujie";
import { ElButton, ElIcon, ElMessage } from "element-plus";
import {
  ArrowLeft,
  ArrowRight,
  Close,
  Files,
  FullScreen,
  Minus,
  ScaleToOriginal,
  TopLeft,
} from "@element-plus/icons-vue";
import { OPEN_DRAWER, OPEN_PAGE } from "@/micro/events";
import type { OpenPageOptions } from "@/micro/props";
import { visibleDrawerPages as pages } from "@/navigation/apps";
import { navIcon } from "@/navigation/icons";
import { appPath } from "@/navigation/menus";
import MicroApp from "./micro-app.vue";

const router = useRouter();
const launcher = useTemplateRef("launcher");
const panel = useTemplateRef("panel");
const current = shallowRef<{ key: string; query: LocationQuery }>();
const page = computed(() =>
  pages.value.find((item) => item.key === current.value?.key),
);
const state = ref<"closed" | "open" | "minimized">("closed");
const fullscreen = ref(false);
const selecting = ref(false);
const title = computed(() =>
  selecting.value || !page.value ? "快捷工作台" : page.value.name,
);
const label = computed(() =>
  state.value === "minimized" ? `恢复${title.value}` : "打开快捷工作台",
);

function open(options?: OpenPageOptions) {
  const target = options
    ? pages.value.find(
        (item) =>
          item.app.appKey === options.appKey && item.path === options.path,
      )
    : page.value;
  if (!pages.value.length || (options && !target)) {
    ElMessage.warning("该页面未配置到抽屉或无权访问");
    return;
  }
  if (target && (target !== page.value || options?.query)) {
    // 只解析参数，保持与主工作区相同的 query 格式，不写入浏览器历史。
    const path = appPath(target.app.appKey, target.path, options?.query);
    current.value = { key: target.key, query: router.resolve(path).query };
  }
  selecting.value = false;
  restore();
}

function restore() {
  state.value = "open";
  nextTick(() => panel.value?.focus());
}

function hide(next: "minimized" | "closed") {
  // 关闭会卸载子应用，仅在本次工作区保留上次页面和打开参数。
  state.value = next;
  if (next === "closed") fullscreen.value = false;
  nextTick(() => launcher.value?.focus());
}

watch(pages, (items) => {
  if (!page.value) current.value = undefined;
  if (!items.length) hide("closed");
});

function exitFullscreen() {
  fullscreen.value = false;
}

bus.$on(OPEN_DRAWER, open);
bus.$on(OPEN_PAGE, exitFullscreen);
onBeforeUnmount(() => {
  bus.$off(OPEN_DRAWER, open);
  bus.$off(OPEN_PAGE, exitFullscreen);
});
</script>

<template>
  <button
    v-if="pages.length && state !== 'open'"
    ref="launcher"
    type="button"
    class="launcher"
    :class="{ minimized: state === 'minimized' }"
    :title="label"
    :aria-label="label"
    @click="state === 'minimized' ? restore() : open()"
  >
    <template v-if="state === 'minimized'">
      <el-icon :size="19">
        <component :is="selecting || !page ? Files : navIcon(page.icon)" />
      </el-icon>
      <span>{{ title }}<small>已最小化</small></span>
      <el-icon :size="16"><TopLeft /></el-icon>
    </template>
    <el-icon v-else :size="22"><Files /></el-icon>
  </button>
  <!-- 最小化时保持子应用挂载，关闭时释放实例。 -->
  <aside
    v-if="state !== 'closed'"
    v-show="state === 'open'"
    ref="panel"
    tabindex="-1"
    class="app-drawer"
    :class="{ fullscreen }"
    :aria-label="title"
  >
    <header>
      <el-button
        v-if="page && !selecting"
        text
        circle
        :icon="ArrowLeft"
        title="返回工作台"
        aria-label="返回工作台"
        @click="selecting = true"
      />
      <h2>{{ title }}</h2>
      <el-button
        text
        circle
        :icon="Minus"
        title="最小化"
        aria-label="最小化"
        @click="hide('minimized')"
      />
      <el-button
        text
        circle
        :icon="fullscreen ? ScaleToOriginal : FullScreen"
        :title="fullscreen ? '退出全屏' : '全屏'"
        :aria-label="fullscreen ? '退出全屏' : '全屏'"
        @click="fullscreen = !fullscreen"
      />
      <el-button
        text
        circle
        :icon="Close"
        title="关闭"
        aria-label="关闭抽屉"
        @click="hide('closed')"
      />
    </header>
    <MicroApp
      v-if="page && current && !selecting"
      :app="page.app"
      :query="current.query"
      is-drawer
    />
    <nav v-else aria-label="选择页面">
      <h3>选择页面</h3>
      <button
        v-for="item in pages"
        :key="item.key"
        type="button"
        @click="open({ appKey: item.app.appKey, path: item.path })"
      >
        <el-icon :size="20"><component :is="navIcon(item.icon)" /></el-icon>
        <span>{{ item.name }}</span>
        <small v-if="item.key === current?.key">上次打开</small>
        <el-icon :size="14"><ArrowRight /></el-icon>
      </button>
    </nav>
  </aside>
</template>

<style scoped>
.launcher,
nav button {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  border: 1px solid var(--border);
  font: inherit;
  background: var(--surface);
  border-radius: var(--radius-lg);
  cursor: pointer;
}
.launcher {
  position: fixed;
  inset: auto var(--space-4) 20% auto;
  z-index: 10;
  justify-content: center;
  box-shadow: 0 4px 16px #0f172a1f;
}
.launcher:not(.minimized) {
  width: 46px;
  height: 46px;
  border: 0;
  border-radius: 50%;
  background: var(--primary);
  color: white;
}
.launcher:not(.minimized):hover {
  background: var(--primary-text);
}
.launcher.minimized {
  height: 56px;
  padding: 0 var(--space-3) 0 var(--space-2);
  color: var(--primary);
  font-size: var(--font-size-md);
  font-weight: 600;
}
.minimized small {
  display: block;
  color: var(--text-secondary);
  font-weight: 400;
}
.app-drawer {
  position: fixed;
  inset: 0 0 0 auto;
  z-index: 10;
  display: grid;
  grid-template: var(--header-height) minmax(0, 1fr) / minmax(0, 1fr);
  width: min(600px, 100vw);
  background: var(--surface);
  border-left: 1px solid var(--border);
  box-shadow: -6px 0 24px #0f172a1a;
  outline: none;
}
.app-drawer.fullscreen {
  width: 100%;
  border: none;
}
header {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  padding: 0 var(--space-3);
  border-bottom: 1px solid var(--border);
}
header .el-button {
  margin: 0;
  font-size: var(--font-size-lg);
}
h2 {
  padding-left: var(--space-2);
  font-size: var(--font-size-lg);
}
h2,
button span {
  flex: auto;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: left;
  color: var(--text);
}
.minimized span {
  max-width: min(10em, 55vw);
}
nav {
  overflow: auto;
  padding: var(--space-5);
  background: var(--background);
}
h3 {
  color: var(--text-secondary);
  font-size: var(--font-size-md);
  font-weight: 500;
}
nav button {
  width: 100%;
  margin-top: var(--space-3);
  padding: var(--space-4);
  color: var(--text-secondary);
}
.launcher.minimized:hover,
nav button:hover {
  border-color: var(--primary-light);
  color: var(--primary);
}
.minimized .el-icon:first-child,
nav button .el-icon:first-child {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
  color: var(--primary-text);
  background: var(--primary-bg);
}
</style>
