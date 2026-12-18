<script setup lang="ts">
import { ElIcon, ElMenuItem, ElSubMenu } from "element-plus";
import type { NavItem } from "@/navigation/apps";
import { navIcon } from "@/navigation/icons";

defineProps<{ node: NavItem }>();
</script>

<template>
  <el-sub-menu v-if="node.children?.length" :index="node.id">
    <template #title>
      <el-icon v-if="node.icon" size="16"
        ><component :is="navIcon(node.icon)"
      /></el-icon>
      <span>{{ node.name }}</span>
    </template>
    <MenuTree v-for="child in node.children" :key="child.id" :node="child" />
  </el-sub-menu>
  <el-menu-item v-else :index="node.url ?? node.id" :disabled="!node.url">
    <el-icon v-if="node.icon" size="16"
      ><component :is="navIcon(node.icon)"
    /></el-icon>
    <template #title>{{ node.name }}</template>
  </el-menu-item>
</template>
