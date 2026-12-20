<script setup lang="ts">
import { ElConfigProvider } from "element-plus";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import AppLoadError from "@/components/layout/app-load-error.vue";
import LayoutLoading from "@/components/layout/layout-loading.vue";
import { RouterView } from "vue-router";
const retry = () => window.location.reload();
</script>

<template>
  <el-config-provider :locale="zhCn">
    <LayoutLoading v-if="!$route.matched.length" is-fixed />
    <AppLoadError
      v-else-if="$route.meta.loadError"
      :message="String($route.meta.loadError)"
      @retry="retry"
    />
    <RouterView v-else />
  </el-config-provider>
</template>
