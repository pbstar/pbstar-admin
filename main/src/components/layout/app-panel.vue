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
import type { LocationQuery } from "vue-router";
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
import { OPEN_PAGE, OPEN_PANEL } from "@/micro/events";
import type { OpenPageOptions } from "@/micro/props";
import { visiblePanelPages as pages } from "@/navigation/apps";
import { navIcon } from "@/navigation/icons";
import { appQuery } from "@/navigation/menus";
import MicroApp from "./micro-app.vue";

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
  selecting.value || !page.value ? "快捷面板" : page.value.name,
);
const label = computed(() =>
  state.value === "minimized" ? `恢复${title.value}` : "打开快捷面板",
);

const edges = ["n", "s", "w", "e", "nw", "ne", "sw", "se"];
const minWidth = 400;
const minHeight = 320;
const viewport = ref({ width: window.innerWidth, height: window.innerHeight });
const bounds = shallowRef<{
  left: number;
  top: number;
  width: number;
  height: number;
}>();

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max));
}

// 全屏和浏览器缩放只改变显示范围，保留用户上次调整的窗口位置和大小。
const panelStyle = computed(() => {
  if (fullscreen.value) return;
  const { width: screenWidth, height: screenHeight } = viewport.value;
  const box = bounds.value;
  const width = Math.min(screenWidth, Math.max(minWidth, box?.width ?? 600));
  const height = Math.min(
    screenHeight,
    Math.max(minHeight, box?.height ?? 600),
  );
  const maxLeft = screenWidth - width;
  const maxTop = screenHeight - height;
  const left = clamp(box?.left ?? maxLeft - 24, 0, maxLeft);
  const top = clamp(box?.top ?? maxTop / 2, 0, maxTop);
  return {
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
  };
});

function updateViewport() {
  viewport.value = { width: window.innerWidth, height: window.innerHeight };
}

function startDrag(event: PointerEvent, edge = "") {
  if (fullscreen.value || event.button !== 0 || !event.isPrimary) return;
  if ((event.target as Element).closest("button")) return;
  event.preventDefault();
  const handle = event.currentTarget as HTMLElement;
  const start = panel.value!.getBoundingClientRect();
  // 指针移入子应用后仍由标题栏或缩放手柄接收事件。
  handle.setPointerCapture(event.pointerId);
  handle.onpointermove = (move) => {
    if (move.pointerId !== event.pointerId) return;
    const dx = move.clientX - event.clientX;
    const dy = move.clientY - event.clientY;
    bounds.value = dragBounds(start, edge, dx, dy);
  };
  handle.onlostpointercapture = () => {
    handle.onpointermove = null;
  };
}

function dragBounds(start: DOMRect, edge: string, dx: number, dy: number) {
  const { width, height } = viewport.value;
  let { left, top, right, bottom } = start;
  if (!edge) {
    return {
      left: clamp(left + dx, 0, width - start.width),
      top: clamp(top + dy, 0, height - start.height),
      width: start.width,
      height: start.height,
    };
  }
  // 缩放时固定对边，避免达到最小尺寸后窗口跟着指针移动。
  if (edge.includes("w")) left = clamp(left + dx, 0, right - minWidth);
  if (edge.includes("e")) right = clamp(right + dx, left + minWidth, width);
  if (edge.includes("n")) top = clamp(top + dy, 0, bottom - minHeight);
  if (edge.includes("s")) bottom = clamp(bottom + dy, top + minHeight, height);
  return { left, top, width: right - left, height: bottom - top };
}

function open(options?: OpenPageOptions) {
  const target = options
    ? pages.value.find(
        (item) =>
          item.app.appKey === options.appKey && item.path === options.path,
      )
    : page.value;
  if (!pages.value.length || (options && !target)) {
    ElMessage.warning("该页面不是面板页或无权访问");
    return;
  }
  if (target && (target !== page.value || options?.query)) {
    const params = appQuery(target.app.appKey, target.path, options?.query);
    current.value = { key: target.key, query: Object.fromEntries(params) };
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

window.addEventListener("resize", updateViewport);
bus.$on(OPEN_PANEL, open);
bus.$on(OPEN_PAGE, exitFullscreen);
onBeforeUnmount(() => {
  window.removeEventListener("resize", updateViewport);
  bus.$off(OPEN_PANEL, open);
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
    class="app-panel"
    :class="{ fullscreen }"
    :style="panelStyle"
    :aria-label="title"
  >
    <header @pointerdown="startDrag($event)">
      <el-button
        v-if="page && !selecting"
        text
        circle
        :icon="ArrowLeft"
        title="返回快捷面板"
        aria-label="返回快捷面板"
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
        aria-label="关闭快捷面板"
        @click="hide('closed')"
      />
    </header>
    <MicroApp
      v-if="page && current && !selecting"
      :app="page.app"
      :query="current.query"
      is-panel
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
    <template v-if="!fullscreen">
      <span
        v-for="edge in edges"
        :key="edge"
        class="resize"
        :class="edge"
        aria-hidden="true"
        @pointerdown="startDrag($event, edge)"
      ></span>
    </template>
  </aside>
</template>

<style scoped src="./app-panel.css"></style>
