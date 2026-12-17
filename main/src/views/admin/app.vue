<script setup lang="ts">
import LayoutLoading from "@/components/layout/LayoutLoading.vue";
import AppLoadError from "@/components/layout/AppLoadError.vue";
import { useSubApp } from "@/micro/useSubApp";

const { subappContainer, generation, loadFailed, syncRoute } = useSubApp();
</script>

<template>
  <div class="subapp-container">
    <div v-show="!loadFailed" :key="generation" ref="subappContainer" class="subapp"></div>
    <AppLoadError v-if="loadFailed" @retry="syncRoute" />
    <LayoutLoading />
  </div>
</template>

<style scoped lang="scss">
.subapp-container {
  width: 100%;
  height: 100%;
  position: relative;
  /* 加载遮罩只覆盖子应用，避免挡住顶部应用切换菜单。 */
  isolation: isolate;
  overflow: hidden;
}

.subapp {
  width: 100%;
  height: 100%;
  border: none;
  outline: none;
}
</style>
