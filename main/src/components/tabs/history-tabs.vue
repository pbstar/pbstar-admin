<script setup lang="ts">
import {
  ElDropdown,
  ElDropdownItem,
  ElDropdownMenu,
  ElIcon,
} from "element-plus";
import { Close, House, MoreFilled } from "@element-plus/icons-vue";
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  useTemplateRef,
  watch,
} from "vue";
import { useRoute, useRouter } from "vue-router";
import { HOME_PATH } from "@/navigation/menus";

const route = useRoute();
const router = useRouter();
type Tab = { name: string; path: string };
const keptTabs = ref<Tab[]>([]);
// 临时页签只在当前地址展示，离开后无需清理历史记录。
const tabs = computed(() => {
  const { pageTitle, keepTab } = route.meta;
  if (keepTab !== false || typeof pageTitle !== "string") return keptTabs.value;
  return [...keptTabs.value, { name: pageTitle, path: route.fullPath }];
});
const moreTabs = shallowRef<Tab[]>([]);
const strip = useTemplateRef("strip");
const observer = new ResizeObserver(fitTabs);
onMounted(() => observer.observe(strip.value!));
onBeforeUnmount(() => observer.disconnect());
watch([() => route.fullPath, () => tabs.value.length], fitTabs, {
  flush: "post",
});

function fitTabs() {
  const bar = strip.value;
  if (!bar) return;
  const style = getComputedStyle(bar);
  const gap = parseFloat(style.columnGap);
  const moreWidth = parseFloat(style.getPropertyValue("--more-size"));
  const widths = Array.from(
    bar.querySelectorAll(":scope > .tab"),
    (tab) => tab.getBoundingClientRect().width + gap,
  );
  let space = bar.getBoundingClientRect().width + gap;
  if (widths.reduce((sum, width) => sum + width, 0) <= space) {
    moreTabs.value = [];
    return;
  }

  // 先给当前页签和更多按钮留足空间，再按打开顺序放入完整页签。
  const active = tabs.value.findIndex((tab) => tab.path === route.fullPath);
  space -= (widths[active] ?? 0) + moreWidth + gap;
  const folded: Tab[] = [];
  for (const [index, tab] of tabs.value.entries()) {
    if (index === active) continue;
    space -= widths[index];
    if (space < 0) folded.push(tab);
  }
  moreTabs.value = folded;
}

watch(
  () => route.fullPath,
  (path) => {
    const { pageTitle, keepTab } = route.meta;
    if (keepTab === false || typeof pageTitle !== "string") return;
    if (keptTabs.value.some((tab) => tab.path === path)) return;
    keptTabs.value.push({ name: pageTitle, path });
  },
  { immediate: true },
);

function close(path: string) {
  keptTabs.value = keptTabs.value.filter((tab) => tab.path !== path);
  if (route.fullPath === path)
    void router.push(keptTabs.value.at(-1)?.path ?? HOME_PATH);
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
        :class="{
          active: tab.path === $route.fullPath,
          folded: moreTabs.includes(tab),
        }"
      >
        <RouterLink v-slot="{ href, navigate }" :to="tab.path" custom>
          <a
            :href="href"
            :title="tab.name"
            :aria-current="tab.path === $route.fullPath ? 'page' : undefined"
            @click="navigate"
            >{{ tab.name }}</a
          >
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
      <el-dropdown
        v-if="moreTabs.length"
        class="overflow-menu"
        trigger="click"
        placement="bottom-end"
        :max-height="320"
        @command="router.push($event)"
      >
        <button
          type="button"
          class="more tab"
          aria-label="更多页签"
          title="更多页签"
        >
          <el-icon size="16"><MoreFilled /></el-icon>
        </button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item
              v-for="tab in moreTabs"
              :key="tab.path"
              :command="tab.path"
              >{{ tab.name }}</el-dropdown-item
            >
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </nav>
</template>

<style scoped>
.page-tabs,
.tab-strip,
.tab {
  display: flex;
  align-items: center;
  min-width: 0;
}
.page-tabs,
.tab-strip {
  gap: var(--space-1);
}
.tab-strip {
  --more-size: 32px;
  position: relative;
  flex: 1;
  overflow: clip;
}
.tab-strip > .active {
  max-width: 100%;
  height: auto;
}
.tab-strip:has(.overflow-menu) > .active {
  max-width: calc(100% - var(--more-size) - var(--space-1));
}
/* 收起的页签脱离布局，保留自然宽度供尺寸变化时重新测量。 */
.folded {
  position: absolute;
  left: 0;
  visibility: hidden;
}
.overflow-menu {
  flex: none;
  margin-left: auto;
}
.tab {
  flex: none;
  width: max-content;
  height: 32px;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
  transition:
    background-color 0.15s,
    color 0.15s;
}
.tab:hover {
  color: var(--text);
  background: var(--surface);
}
.tab.active,
.more[aria-expanded="true"],
.close:is(:hover, :focus-visible) {
  color: var(--primary-text);
  background: var(--primary-bg);
}
.tab.active {
  font-weight: 600;
}
.tab a,
.home {
  gap: 6px;
  padding: 0 var(--space-3);
  text-decoration: none;
}
.tab a {
  line-height: 32px;
  color: inherit;
  padding-right: 6px;
  overflow-wrap: anywhere;
}
.page-tabs button {
  display: grid;
  place-items: center;
  border: 0;
  cursor: pointer;
}
.more {
  width: var(--more-size);
}
.close {
  flex: none;
  width: 22px;
  height: 22px;
  margin-right: var(--space-1);
  border-radius: var(--radius-sm);
  background: transparent;
  color: inherit;
}
@media (max-width: 620px) {
  .home span {
    display: none;
  }
  .home {
    padding: 0 var(--space-2);
  }
}
</style>
