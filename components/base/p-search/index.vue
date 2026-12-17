<script setup lang="ts">
const emit = defineEmits(["search", "reset"]);
</script>

<template>
  <div class="search">
    <slot />
    <div>
      <el-button type="primary" plain @click="emit('search')">搜索</el-button>
      <el-button @click="emit('reset')">重置</el-button>
    </div>
  </div>
</template>

<style scoped>
.search {
  --field-width: min(220px, 100%);
  --field-label-width: auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
  background: var(--c-bg);
  color: var(--c-text2);
}
</style>
