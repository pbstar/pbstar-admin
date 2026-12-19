<script setup lang="ts">
import { ElIcon } from "element-plus";
import { Close, House } from "@element-plus/icons-vue";
import { nextTick, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { HOME_PATH } from "@/navigation/menus";

const route = useRoute();
const router = useRouter();
const tabs = ref<{ name: string; path: string }[]>([]);
const strip = ref<HTMLElement>();

watch(
  () => route.fullPath,
  async (path) => {
    const name = route.meta.pageTitle;
    if (
      typeof name === "string" &&
      !tabs.value.some((tab) => tab.path === path)
    ) {
      tabs.value.push({ name, path });
    }
    await nextTick();
    strip.value
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  },
  { immediate: true },
);

function close(path: string) {
  tabs.value = tabs.value.filter((tab) => tab.path !== path);
  if (route.fullPath === path)
    router.push(tabs.value.at(-1)?.path ?? HOME_PATH);
}
</script>

<template>
  <nav class="page-tabs" aria-label="已打开页面">
    <RouterLink
      class="home tab"
      :class="{ active: $route.fullPath === HOME_PATH }"
      :to="HOME_PATH"
      aria-label="首页"
    >
      <el-icon size="16"><House /></el-icon><span>首页</span>
    </RouterLink>
    <div ref="strip" class="tab-strip">
      <div
        v-for="tab in tabs"
        :key="tab.path"
        class="tab"
        :class="{ active: tab.path === $route.fullPath }"
      >
        <RouterLink v-slot="{ href, navigate }" :to="tab.path" custom>
          <a
            :href="href"
            :aria-current="tab.path === $route.fullPath ? 'page' : undefined"
            @click="navigate"
          >
            <span :title="tab.name">{{ tab.name }}</span>
          </a>
        </RouterLink>
        <button
          type="button"
          class="close"
          :aria-label="'关闭' + tab.name"
          @click="close(tab.path)"
        >
          <el-icon size="12"><Close /></el-icon>
        </button>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.page-tabs,
.tab-strip,
.tab {
  display: flex;
  align-items: center;
}
.page-tabs,
.tab-strip {
  gap: var(--space-1);
  min-width: 0;
}
.tab-strip {
  overflow-x: auto;
  scrollbar-width: thin;
}
.tab {
  flex: none;
  transition: background-color 0.15s;
  height: 32px;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
}
.tab.active {
  color: var(--primary-text);
  background: var(--surface);
  box-shadow: inset 0 -2px var(--primary);
}
.tab:hover {
  color: var(--primary-text);
  background: var(--surface);
}
.tab a,
.home {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 var(--space-3);
  text-decoration: none;
}
.tab a {
  height: 100%;
  color: inherit;
  padding-right: var(--space-1);
}
.tab a span {
  max-width: 14em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.close {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  margin-right: var(--space-1);
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.close:is(:hover, :focus-visible) {
  background: var(--primary-bg);
}
</style>
