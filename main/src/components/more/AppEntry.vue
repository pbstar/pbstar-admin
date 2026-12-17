<script setup lang="ts">
import { computed } from "vue";
import { pIcon } from "@Pcomponents";
import type { AppItem } from "@/navigation/apps";

const props = defineProps<{ app: AppItem; current?: boolean; compact?: boolean }>();
const pages = computed(() => props.app.navs.filter(nav => nav.url));
const entry = computed(() => pages.value[0]?.url);
const preview = computed(() => pages.value.slice(0, 2).map(nav => nav.name).join(" · "));
</script>

<template>
  <component :is="entry ? 'router-link' : 'button'" class="app-entry"
    :class="{ current, compact }" :data-app="app.appKey" :title="app.name"
    :to="entry ? (current ? $route.fullPath : entry) : undefined" :disabled="entry ? undefined : true">
    <span class="app-icon" aria-hidden="true"><p-icon :name="app.icon" :size="compact ? 20 : 22" /></span>
    <span class="entry-text">
      <span class="entry-name">{{ app.name }}</span>
      <small v-if="!compact && preview">{{ preview }}</small>
    </span>
    <p-icon v-if="current || !compact" class="indicator" aria-hidden="true"
      :name="current ? 'el-icon-Select' : 'el-icon-Right'" size="14" />
  </component>
</template>

<style scoped>
.app-entry {
  --icon-ink: #3661ca;
  display: flex;
  position: relative;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
  padding: 16px;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-lg);
  background: var(--c-bg);
  color: var(--c-text);
  text-align: left;
  text-decoration: none;
}
.app-entry[data-app="example"] { --icon-ink: #397764; }
.app-entry[data-app="out-app"] { --icon-ink: #8756a0; }
.app-entry:is(:any-link:hover, :focus-visible) { border-color: var(--c-bg-theme-light); background: var(--c-bg-box); }
.app-entry:focus-visible { outline: 2px solid var(--c-bg-theme); outline-offset: -2px; }
.app-entry:disabled { opacity: .55; }
.app-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--icon-ink) 10%, white);
  color: var(--icon-ink);
}
.entry-text { flex: 1; min-width: 0; }
.entry-name, small { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.entry-name { font-size: var(--font-size-md); font-weight: 600; }
small { margin-top: 4px; color: var(--c-text2); font-size: var(--font-size-xs); }
.indicator { flex: none; color: var(--c-text2); }
.compact { flex-direction: column; gap: 6px; padding: 9px 4px; border-color: transparent; text-align: center; }
.compact .entry-text { width: 100%; }
.compact .entry-name { font-size: var(--font-size-xs); font-weight: 500; }
.compact .app-icon { width: 36px; height: 36px; border-radius: 10px; }
.compact.current { background: var(--c-bg-theme-tint); color: var(--c-text3); }
.compact .indicator { position: absolute; top: 5px; right: 5px; color: var(--c-text3); }
</style>
