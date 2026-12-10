<script setup lang="ts">
import { computed, ref } from "vue";
import { pIcon } from "@Pcomponents";
import { useAppsStore, type AppItem } from "@/stores/apps";
import AppEntry from "./AppEntry.vue";

const apps = useAppsStore();
const popover = ref<{ hide(): void }>();
const groups = computed(() => {
  const groups = new Map<string, AppItem[]>();
  for (const app of apps.visibleApps) {
    if (!groups.has(app.group)) groups.set(app.group, []);
    groups.get(app.group)!.push(app);
  }
  return groups;
});
</script>

<template>
  <el-popover ref="popover" trigger="click" placement="bottom-start" :width="296" :show-arrow="false">
    <template #reference>
      <button class="apps header-action" type="button" :aria-label="apps.currentApp ? '切换应用，当前为' + apps.currentApp.name : '切换应用'">
        <p-icon :name="apps.currentApp?.icon || 'el-icon-Grid'" />
        <span class="name">{{ apps.currentApp?.name || "切换应用" }}</span>
        <p-icon name="el-icon-ArrowDown" size="12" />
      </button>
    </template>
    <div class="app-groups">
      <section v-for="[name, entries] in groups" :key="name">
        <h2>{{ name }}</h2>
        <div class="choices">
          <AppEntry v-for="app in entries" :key="app.appKey" compact :app="app"
            :current="app.appKey === apps.currentApp?.appKey" @click="popover?.hide()" />
        </div>
      </section>
      <el-empty v-if="!groups.size" description="暂无应用" :image-size="48" />
    </div>
  </el-popover>
</template>

<style scoped>
.apps { min-width: 0; background: transparent; }
.name { max-width: 12em; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.apps[aria-expanded="true"] { background: var(--c-menu-active-bg); }
.app-groups { max-height: min(360px, 65vh); overflow-y: auto; }
.app-groups section + section { margin-top: var(--space-3); border-top: 1px solid var(--c-border-light); }
.app-groups h2 { margin: 6px 4px; font-size: var(--font-size-xs); color: var(--c-text2); font-weight: 500; }
.choices { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; }
</style>
