<script setup lang="ts">
import { ElEmpty } from "element-plus";
import { computed, ref, onMounted } from "vue";
import { PIcon, PTitle } from "@Pcomponents";
import { getDashboardStats, type DashboardStats } from "@/api";
import { visibleApps } from "@/navigation/apps";
import { apps } from "@Papps/manifest";
import AppEntry from "@/components/header/app-entry.vue";

const totals = ref<DashboardStats>();
const metrics = computed(() => [
  { label: "用户数", value: totals.value?.userCount, icon: "User" },
  { label: "应用数", value: apps.length, icon: "Grid" },
  { label: "角色数", value: totals.value?.roleCount, icon: "Avatar" },
]);

onMounted(async () => {
  const res = await getDashboardStats().catch(() => null);
  if (res?.code === 200) totals.value = res.data;
});
</script>

<template>
  <div class="p-page">
    <p-title title="数据概览" icon="DataAnalysis" />
    <dl class="metrics">
      <div v-for="metric in metrics" :key="metric.label" class="metric">
        <dt><p-icon :name="metric.icon" size="16" />{{ metric.label }}</dt>
        <dd>{{ metric.value ?? "—" }}</dd>
      </div>
    </dl>
    <section>
      <h2>我的应用</h2>
      <div class="app-grid">
        <AppEntry v-for="app in visibleApps" :key="app.appKey" :app="app" />
      </div>
      <el-empty v-if="!visibleApps.length" description="暂无应用" />
    </section>
  </div>
</template>

<style scoped>
.p-page {
  container-type: inline-size;
}
.metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-bottom: var(--space-2);
  padding: var(--space-5) 0;
  border-radius: var(--radius-md);
  background: linear-gradient(105deg, var(--primary-bg), var(--background));
}
.metric {
  padding: 0 clamp(12px, 2.5vw, 36px);
}
.metric + .metric {
  border-left: 1px solid var(--primary-light);
}
.metric dt {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
}
.metric dt .el-icon {
  color: var(--primary-text);
}
.metric dd {
  margin-top: 6px;
  color: var(--text);
  font-size: 30px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
@container (max-width: 360px) {
  .metrics {
    grid-template-columns: 1fr;
    padding: var(--space-1) var(--space-3);
  }
  .metric {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    padding: var(--space-2) 0;
  }
  .metric + .metric {
    border-left: 0;
    border-top: 1px solid var(--primary-light);
  }
  .metric dt {
    flex: none;
  }
  .metric dd {
    margin: 0;
    font-size: var(--font-size-xl);
  }
}
h2 {
  margin: 0 0 var(--space-3);
  font-size: var(--font-size-lg);
  color: var(--text);
}
.app-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
  gap: var(--space-3);
}
</style>
