<script setup lang="ts">
import * as icons from "@element-plus/icons-vue";

defineProps<{ name: string; size?: string | number }>();
</script>

<template>
  <el-icon :size="size ?? 16">
    <component :is="icons[name as keyof typeof icons]" />
  </el-icon>
</template>
