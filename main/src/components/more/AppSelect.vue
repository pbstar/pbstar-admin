<script setup lang="ts">
import { computed, ref } from "vue";
import { pIcon } from "@Pcomponents";
import { useAppsStore, type AppItem } from "@/stores/apps";
import AppEntry from "./AppEntry.vue";

const apps = useAppsStore();
const current = computed(() => apps.getApp());
const popover = ref<{ hide(): void }>();
const groups = computed(() => {
  const groups = new Map<string, AppItem[]>();
  for (const app of apps.getApps()) {
    if (!groups.has(app.group)) groups.set(app.group, []);
    groups.get(app.group)!.push(app);
  }
  return groups;
});
</script>

<template>
  <el-popover ref="popover" trigger="click" placement="bottom-start" :width="280">
    <template #reference>
      <button class="apps header-action" type="button" aria-label="切换应用">
        <p-icon :name="current?.icon || 'el-icon-Grid'" />
        <span class="name">{{ current?.name || "选择应用" }}</span>
        <p-icon name="el-icon-ArrowDown" size="12" />
      </button>
    </template>
    <div class="app-groups">
      <section v-for="[name, entries] in groups" :key="name">
        <h2>{{ name }}</h2>
        <AppEntry v-for="app in entries" :key="app.appKey" class="child"
          :app="app" :current="app.appKey === current?.appKey" @click="popover?.hide()" />
      </section>
      <el-empty v-if="!groups.size" description="暂无应用" :image-size="48" />
    </div>
  </el-popover>
</template>

<style scoped>
.apps { background: var(--c-bg-box); }
.app-groups { max-height: 340px; overflow-y: auto; --entry-padding: 8px 10px; }
.app-groups h2 { margin: 8px 0; font-size: var(--font-size-xs); color: var(--c-text2); }
.child { margin-bottom: var(--space-1); border-color: transparent; }
</style>
