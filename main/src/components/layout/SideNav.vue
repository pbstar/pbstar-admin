<script setup lang="ts">
import { computed, ref } from "vue";
import { pIcon } from "@Pcomponents";
import { useAppsStore } from "@/navigation/apps";
import { HOME_PATH } from "@/navigation/menus";
import MenuTree from "./MenuTree.vue";

const apps = useAppsStore();
const collapsed = ref(false);
const home = { id: "home", name: "首页", url: HOME_PATH, icon: "House" };
const items = computed(() => apps.currentApp?.navsTree ?? [home]);
</script>

<template>
  <nav class="sidebar" :class="{ collapsed }" aria-label="侧栏导航">
    <el-menu router :default-active="String($route.meta.activeMenu ?? $route.fullPath)" :collapse="collapsed" :collapse-transition="false">
      <MenuTree v-for="item in items" :key="item.id" :node="item" />
    </el-menu>
    <button type="button" class="collapseBtn" :aria-label="collapsed ? '展开侧栏' : '收起侧栏'"
      :aria-expanded="!collapsed" @click="collapsed = !collapsed">
      <p-icon :name="collapsed ? 'Expand' : 'Fold'" />
      <span v-if="!collapsed">收起侧栏</span>
    </button>
  </nav>
</template>

<style scoped lang="scss">
.sidebar {
  width: var(--sider-width);
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--c-border);
  background: var(--c-bg);
  --el-menu-item-height: 40px;
  --el-menu-sub-item-height: 40px;
  --el-menu-base-level-padding: 14px;
  --el-menu-hover-bg-color: var(--c-menu-hover-bg);
}
.sidebar.collapsed { width: var(--sider-width-collapsed); }
.sidebar > .el-menu {
  flex: 1;
  overflow: auto;
  width: 100%;
  padding: var(--space-3) var(--space-2);
  border: 0;
}
.sidebar :deep(.el-menu-item), .sidebar :deep(.el-sub-menu__title) {
  margin-bottom: var(--space-1);
  border-radius: var(--radius-sm);
  color: var(--c-text2);
}
.sidebar :deep(.el-menu-item.is-active) {
  color: var(--c-text3);
  background: var(--c-menu-active-bg);
  font-weight: 600;
}
.sidebar.collapsed :deep(.el-menu-tooltip__trigger),
.sidebar.collapsed :deep(.el-sub-menu__title) { justify-content: center; padding: 0; }
.sidebar.collapsed :deep(.el-icon) { margin: 0; }
.collapseBtn {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-5);
  color: var(--c-text2);
  background: transparent;
  border: 0;
  border-top: 1px solid var(--c-border);
  cursor: pointer;
}
.collapseBtn:hover { color: var(--c-text3); background: var(--c-menu-hover-bg); }
</style>
