<script setup lang="ts">
import { computed } from "vue";
import { pIcon } from "@Pcomponents";
import type { AppItem } from "@/stores/apps";

const props = defineProps<{ app: AppItem; current?: boolean }>();
const entry = computed(() => props.app.navs.find(nav => nav.url)?.url);
</script>

<template>
  <component :is="entry ? 'router-link' : 'button'" class="app-entry"
    :to="entry ? (current ? $route.fullPath : entry) : undefined" :disabled="entry ? undefined : true"
    :class="{ current }">
    <span class="app-icon"><p-icon :name="app.icon" size="20" /></span>
    <span class="entry-name">{{ app.name }}</span>
    <p-icon :name="current ? 'el-icon-Check' : 'el-icon-ArrowRight'" size="14" />
  </component>
</template>

<style scoped>
.app-entry {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
  padding: var(--entry-padding, 16px);
  border: 1px solid var(--c-border);
  border-radius: var(--radius-md);
  background: var(--c-bg);
  color: var(--c-text2);
  text-decoration: none;
}
.app-entry:hover, .app-entry.current {
  border-color: var(--c-bg-theme-light);
  background: var(--c-bg-theme-tint);
  color: var(--c-text3);
}
.app-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
  background: var(--c-bg-theme-tint);
  color: var(--c-text3);
}
.entry-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--c-text);
  font-size: var(--font-size-md);
  font-weight: 500;
}
</style>
