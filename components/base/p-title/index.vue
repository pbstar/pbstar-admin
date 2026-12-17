<script setup lang="ts">
defineProps<{ title: string }>();
</script>

<template>
  <div class="p-title">
    <h1 class="section-title">{{ title }}</h1>
    <div v-if="$slots.default" class="actions"><slot /></div>
  </div>
</template>

<style scoped>
.p-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 42px;
  border-bottom: 1px solid var(--c-border);
}
.section-title { margin: 0; color: var(--c-text); font-size: var(--font-size-xl); font-weight: 600; }
.actions { display: flex; align-items: center; }
</style>
