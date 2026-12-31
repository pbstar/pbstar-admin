<script setup lang="ts">
import { onBeforeUnmount } from "vue";
import { destroyApp } from "wujie";
import { apps } from "@Papps/manifest";
import AppPanel from "@/components/layout/app-panel.vue";
import AppHeader from "@/components/header/app-header.vue";
import SideNav from "@/components/sidebar/side-nav.vue";
import HistoryTabs from "@/components/tabs/history-tabs.vue";

onBeforeUnmount(() => {
  for (const { appKey } of apps) void destroyApp(`micro-${appKey}`);
});
</script>

<template>
  <div class="workspace">
    <AppHeader class="workspace-header" />
    <SideNav />
    <main class="work-area">
      <HistoryTabs />
      <div class="page-frame"><RouterView :key="$route.path" /></div>
    </main>
  </div>
  <AppPanel />
</template>

<style scoped>
.workspace {
  height: 100dvh;
  display: grid;
  grid-template: var(--header-height) minmax(0, 1fr) / auto minmax(0, 1fr);
  background: var(--background);
}
.workspace-header {
  grid-column: 1 / -1;
}
.work-area {
  min-width: 0;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3) var(--space-3);
}
.page-frame {
  min-width: 0;
  overflow: auto;
  border-radius: var(--radius-md);
}
@media (max-width: 620px) {
  .work-area {
    padding: var(--space-1) var(--space-2) var(--space-2);
    gap: var(--space-1);
  }
}
</style>
