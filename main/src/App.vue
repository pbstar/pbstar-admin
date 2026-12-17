<script setup lang="ts">
import AppLoadError from "@/components/layout/AppLoadError.vue";
import LayoutLoading from "@/components/layout/LayoutLoading.vue";
import { RouterView } from "vue-router";
const retry = () => window.location.reload();
</script>

<template>
  <LayoutLoading v-if="!$route.matched.length" :visible="true" is-fixed />
  <AppLoadError v-else-if="$route.meta.loadError" :message="String($route.meta.loadError)" @retry="retry" />
  <RouterView v-else />
</template>
