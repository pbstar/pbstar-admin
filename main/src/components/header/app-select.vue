<script setup lang="ts">
import { ElEmpty, ElIcon, ElPopover } from "element-plus";
import { ArrowDown } from "@element-plus/icons-vue";
import { useAppsStore } from "@/navigation/apps";
import { navIcon } from "@/navigation/icons";
import AppEntry from "./app-entry.vue";

const apps = useAppsStore();
</script>

<template>
  <el-popover
    trigger="click"
    role="dialog"
    placement="bottom-start"
    :width="288"
    :popper-style="{
      maxWidth: 'calc(100vw - 24px)',
      padding: 'var(--space-2)',
      borderRadius: 'var(--radius-lg)',
    }"
    :teleported="false"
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
        <el-icon class="chevron" size="12"><ArrowDown /></el-icon>
      </button>
    </template>
    <template #default="{ hide }">
      <nav class="app-list" aria-label="切换应用">
        <AppEntry
          v-for="app in apps.visibleApps"
          :key="app.appKey"
          compact
          :app="app"
          :current="app.appKey === apps.currentApp?.appKey"
          @click="hide"
        />
        <el-empty
          v-if="!apps.visibleApps.length"
          description="暂无应用"
          :image-size="48"
        />
      </nav>
    </template>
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
.chevron {
  transition: transform 0.15s;
}
.apps[aria-expanded="true"] .chevron {
  transform: rotate(180deg);
}
.app-list {
  display: grid;
  gap: var(--space-1);
  max-height: min(360px, 65vh);
  overflow-y: auto;
}
</style>
