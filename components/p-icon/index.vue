<script setup lang="ts">
import { ref } from "vue";
import { ElIcon } from "element-plus";
import { Grid } from "@element-plus/icons-vue";
import { builtInIcons, isRemoteIcon } from "./icons";

const { name = "Grid" } = defineProps<{
  name?: string;
  size?: number | string;
  color?: string;
}>();

const failedSrc = ref<string>();
</script>

<template>
  <el-icon :size="size" :color="color">
    <img
      v-if="name !== failedSrc && isRemoteIcon(name)"
      :src="name"
      alt=""
      referrerpolicy="no-referrer"
      @error="failedSrc = name"
    />
    <component v-else :is="builtInIcons.get(name) ?? Grid" />
  </el-icon>
</template>

<style scoped>
img {
  width: 1em;
  height: 1em;
  object-fit: contain;
}
</style>
