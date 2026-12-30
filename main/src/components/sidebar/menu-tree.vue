<script setup lang="ts">
import { PIcon } from "@Pcomponents";
import { ElMenuItem, ElSubMenu } from "element-plus";
import type { NavItem } from "@/navigation/apps";

defineProps<{ node: NavItem }>();
</script>

<template>
  <el-sub-menu v-if="node.children?.length" :index="node.id">
    <template #title>
      <p-icon v-if="node.icon" :name="node.icon" size="16" />
      <span class="menu-label" :title="node.name">{{ node.name }}</span>
    </template>
    <MenuTree v-for="child in node.children" :key="child.id" :node="child" />
  </el-sub-menu>
  <el-menu-item v-else :index="node.url ?? node.id" :disabled="!node.url">
    <p-icon v-if="node.icon" :name="node.icon" size="16" />
    <template #title>
      <span class="menu-label" :title="node.name">{{ node.name }}</span>
    </template>
  </el-menu-item>
</template>
