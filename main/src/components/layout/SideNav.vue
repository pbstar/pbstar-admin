<script setup lang="ts">
import { useNavMenu, useSiderCollapse } from "@/components/layout/useLayoutState";
import { pIcon } from "@Pcomponents";
import MenuTree from "./MenuTree.vue";

const { listTree, activeIndex, selectNav } = useNavMenu();
const { collapsed, toggleCollapsed } = useSiderCollapse();
</script>

<template>
  <div class="navBox">
    <div class="menuScroll">
      <MenuTree
        :menuList="listTree"
        :activeIndex="activeIndex"
        :collapse="collapsed"
        isRoot
        @select="selectNav"
      />
    </div>
    <button type="button" class="collapseBtn" :aria-label="collapsed ? '展开侧栏' : '折叠侧栏'"
      :aria-expanded="!collapsed" @click="toggleCollapsed">
      <p-icon :name="collapsed ? 'el-icon-Expand' : 'el-icon-Fold'" />
    </button>
  </div>
</template>

<style scoped lang="scss">
.navBox {
  width: 100%;
  height: 100%;
  background: var(--c-bg);
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .menuScroll {
    flex: 1;
    min-height: 0;
  }

  .collapseBtn {
    background: transparent;
    border: 0;
    border-top: 1px solid var(--c-border-light);
    flex-shrink: 0;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--c-text2);
    cursor: pointer;
    transition: background-color 0.15s, color 0.15s;

    &:hover {
      color: var(--c-text3);
      background: var(--c-menu-hover-bg);
    }
  }
}
</style>
