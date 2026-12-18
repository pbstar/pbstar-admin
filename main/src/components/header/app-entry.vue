<script setup lang="ts">
import { ElIcon } from "element-plus";
import { Right, Select } from "@element-plus/icons-vue";
import type { AppItem } from "@/navigation/apps";
import { navIcon } from "@/navigation/icons";

defineProps<{ app: AppItem; current?: boolean; compact?: boolean }>();
</script>

<template>
  <RouterLink
    class="app-entry"
    :class="{ current, compact }"
    :data-app="app.appKey"
    :title="app.name"
    :to="current ? $route.fullPath : app.navs[0].url"
  >
    <span class="app-icon" aria-hidden="true">
      <el-icon :size="compact ? 20 : 22"
        ><component :is="navIcon(app.icon)"
      /></el-icon>
    </span>
    <span class="entry-text">
      <span class="entry-name">{{ app.name }}</span>
      <small v-if="!compact">{{
        app.navs
          .slice(0, 2)
          .map((nav) => nav.name)
          .join(" · ")
      }}</small>
    </span>
    <el-icon
      v-if="current || !compact"
      class="indicator"
      aria-hidden="true"
      size="14"
    >
      <Select v-if="current" /><Right v-else />
    </el-icon>
  </RouterLink>
</template>

<style scoped>
.app-entry {
  --icon-ink: #3661ca;
  display: flex;
  position: relative;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
  padding: var(--space-4);
  transition:
    border-color 0.15s,
    background-color 0.15s;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  background: var(--surface);
  color: var(--text);
  text-align: left;
  text-decoration: none;
}
.app-entry[data-app="example"] {
  --icon-ink: #397764;
}
.app-entry[data-app="out-app"] {
  --icon-ink: #8756a0;
}
.app-entry:is(:any-link:hover, :focus-visible) {
  border-color: var(--primary-light);
  background: var(--primary-bg);
}
.app-entry:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: -2px;
}
.app-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: var(--radius-lg);
  background: color-mix(in srgb, var(--icon-ink) 10%, white);
  color: var(--icon-ink);
}
.entry-text {
  flex: 1;
  min-width: 0;
}
.entry-name,
small {
  display: block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.entry-name {
  font-size: var(--font-size-md);
  font-weight: 600;
}
small {
  margin-top: 6px;
  color: var(--text-secondary);
  font-size: var(--font-size-xs);
}
.indicator {
  flex: none;
  color: var(--text-secondary);
}
.compact {
  flex-direction: column;
  gap: 6px;
  padding: 12px 4px;
  border-color: transparent;
  text-align: center;
}
.compact .entry-text {
  width: 100%;
}
.compact .entry-name {
  font-size: var(--font-size-xs);
  font-weight: 500;
}
.compact .app-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
}
.compact.current {
  background: var(--primary-bg);
  color: var(--primary-text);
}
.compact .indicator {
  position: absolute;
  top: 5px;
  right: 5px;
  color: var(--primary-text);
}
</style>
