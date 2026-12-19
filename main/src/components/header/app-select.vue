<script setup lang="ts">
import { ElEmpty, ElIcon, ElPopover } from "element-plus";
import { ArrowDown } from "@element-plus/icons-vue";
import { computed, ref } from "vue";
import { useAppsStore } from "@/navigation/apps";
import { navIcon } from "@/navigation/icons";
import { groupApps } from "@Passets/constants/apps";
import AppEntry from "./app-entry.vue";

const apps = useAppsStore();
const popover = ref<{ hide(): void }>();
const groups = computed(() => groupApps(apps.visibleApps));
</script>

<template>
  <el-popover
    ref="popover"
    trigger="click"
    placement="bottom-start"
    :width="320"
    :show-arrow="false"
  >
    <template #reference>
      <button
        class="apps header-action"
        type="button"
        :aria-label="
          apps.currentApp
            ? '切换应用，当前为' + apps.currentApp.name
            : '切换应用'
        "
      >
        <el-icon size="16"
          ><component :is="navIcon(apps.currentApp?.icon)"
        /></el-icon>
        <span class="name">{{ apps.currentApp?.name || "切换应用" }}</span>
        <el-icon size="12"><ArrowDown /></el-icon>
      </button>
    </template>
    <div class="app-groups">
      <section v-for="[name, entries] in groups" :key="name">
        <h2>{{ name }}</h2>
        <div class="choices">
          <AppEntry
            v-for="app in entries"
            :key="app.appKey"
            compact
            :app="app"
            :current="app.appKey === apps.currentApp?.appKey"
            @click="popover?.hide()"
          />
        </div>
      </section>
      <el-empty v-if="!groups.size" description="暂无应用" :image-size="48" />
    </div>
  </el-popover>
</template>

<style scoped>
.apps {
  min-width: 0;
}
.name {
  max-width: 12em;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.app-groups {
  max-height: min(360px, 65vh);
  overflow-y: auto;
}
.app-groups section + section {
  margin-top: var(--space-3);
  border-top: 1px solid var(--border-light);
}
.app-groups h2 {
  margin: 6px 8px 10px;
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
  font-weight: 500;
}
.choices {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
}
</style>
