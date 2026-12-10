<script setup lang="ts">
import LayoutLoading from "@/components/layout/LayoutLoading.vue";
import { RouterView } from "vue-router";
</script>

<template>
  <LayoutLoading v-if="!$route.matched.length" :visible="true" is-fixed />
  <RouterView v-else />
</template>
