<script setup lang="ts">
import { PIcon } from "@Pcomponents";
import { ElMenu } from "element-plus";
import { computed, ref } from "vue";
import { useCurrentApp } from "@/navigation/apps";
import { HOME_PATH } from "@/navigation/menus";
import MenuTree from "./menu-tree.vue";

const currentApp = useCurrentApp();
const collapsed = ref(window.innerWidth <= 900);
const home = { id: "home", name: "首页", url: HOME_PATH, icon: "House" };
const items = computed(() => currentApp.value?.tree ?? [home]);
</script>

<template>
  <nav class="sidebar" :class="{ collapsed }">
    <el-menu
      router
      :default-active="String($route.meta.activeMenu ?? $route.fullPath)"
      :collapse="collapsed"
      :collapse-transition="false"
    >
      <MenuTree v-for="item in items" :key="item.id" :node="item" />
    </el-menu>
    <button type="button" class="collapse-btn" @click="collapsed = !collapsed">
      <p-icon size="16" :name="collapsed ? 'Expand' : 'Fold'" />
      <span v-if="!collapsed">收起侧栏</span>
    </button>
  </nav>
</template>

<style scoped>
.sidebar {
  min-height: 0;
  width: var(--sider-width);
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--border);
  background: var(--surface);
  --el-menu-item-height: 40px;
  --el-menu-sub-item-height: 40px;
  --el-menu-base-level-padding: 12px;
  --el-menu-level-padding: 16px;
  --el-menu-hover-bg-color: var(--hover);
}
.sidebar.collapsed {
  width: var(--sider-width-collapsed);
}
.sidebar > .el-menu {
  flex: 1;
  overflow: auto;
  overscroll-behavior: contain;
  width: 100%;
  padding: var(--space-3) var(--space-2);
  border: 0;
}
.sidebar :deep(.el-menu-item),
.sidebar :deep(.el-sub-menu__title) {
  margin-bottom: var(--space-1);
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
}
.sidebar :deep(.el-sub-menu.is-active > .el-sub-menu__title) {
  color: var(--primary-text);
}
.sidebar :deep(.el-menu-item.is-active) {
  color: var(--primary-text);
  background: var(--primary-bg);
  font-weight: 600;
}
.sidebar.collapsed :deep(.el-menu-tooltip__trigger),
.sidebar.collapsed :deep(.el-sub-menu__title) {
  justify-content: center;
  padding: 0;
}
.sidebar.collapsed :deep(.el-icon) {
  margin: 0;
}
.sidebar:not(.collapsed) :deep(.menu-label) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.collapse-btn {
  flex: none;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-5);
  color: var(--text-secondary);
  background: transparent;
  border: 0;
  border-top: 1px solid var(--border);
  cursor: pointer;
}
.collapsed .collapse-btn {
  padding-inline: 0;
  justify-content: center;
}
.collapse-btn:hover {
  color: var(--primary-text);
  background: var(--hover);
}
</style>
