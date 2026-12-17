<script setup lang="ts">
import { pIcon } from "@Pcomponents";
import type { NavItem } from "@/navigation/apps";

defineProps<{ node: NavItem }>();
</script>

<template>
  <el-sub-menu v-if="node.children?.length" :index="node.id">
    <template #title>
      <p-icon v-if="node.icon" :name="node.icon" />
      <span>{{ node.name }}</span>
    </template>
    <MenuTree v-for="child in node.children" :key="child.id" :node="child" />
  </el-sub-menu>
  <el-menu-item v-else :index="node.url ?? node.id" :disabled="!node.url">
    <p-icon v-if="node.icon" :name="node.icon" />
    <template #title>{{ node.name }}</template>
  </el-menu-item>
</template>
