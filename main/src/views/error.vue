<script setup lang="ts">
import { ElButton } from "element-plus";
import { HOME_PATH } from "@/navigation/menus";

defineProps<{ code?: string }>();
</script>

<template>
  <main>
    <strong>{{ code || "404" }}</strong>
    <h1>{{ code === "403" ? "没有访问权限" : "页面不存在" }}</h1>
    <p>
      {{
        code === "403"
          ? "请联系管理员确认账号权限。"
          : "请检查链接，或从首页重新进入。"
      }}
    </p>
    <el-button type="primary" @click="$router.replace(HOME_PATH)"
      >返回首页</el-button
    >
  </main>
</template>

<style scoped>
main {
  display: grid;
  place-content: center;
  justify-items: center;
  gap: var(--space-4);
  min-height: 100%;
  background: var(--background);
}
strong {
  font-size: 72px;
  color: var(--primary);
  line-height: 1;
}
h1 {
  font-size: 22px;
}
p {
  color: var(--text-secondary);
  font-size: var(--font-size-md);
  margin-bottom: var(--space-2);
}
</style>
