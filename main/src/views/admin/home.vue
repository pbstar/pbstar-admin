<script setup lang="ts">
import { ElEmpty, ElIcon } from "element-plus";
import { Avatar, DataAnalysis, Grid, User } from "@element-plus/icons-vue";
import { ref, onMounted } from "vue";
import { PTitle } from "@Pcomponents";
import { getDashboardStats, type DashboardStats } from "@/api";
import { useAppsStore } from "@/navigation/apps";
import { apps as appList } from "@Passets/constants/apps";
import AppEntry from "@/components/header/app-entry.vue";

const apps = useAppsStore();
const totals = ref<DashboardStats>();
const metrics = [
  { key: "userCount", label: "用户数", icon: User },
  { key: "appCount", label: "应用数", icon: Grid },
  { key: "roleCount", label: "角色数", icon: Avatar },
] as const;

onMounted(async () => {
  const res = await getDashboardStats().catch(() => null);
  if (res?.code === 200) totals.value = res.data;
});
</script>

<template>
  <div class="p-page">
    <p-title title="数据概览" :icon="DataAnalysis" />
    <dl class="metrics">
      <div v-for="metric in metrics" :key="metric.key" class="metric">
        <dt>
          <el-icon size="16"><component :is="metric.icon" /></el-icon
          >{{ metric.label }}
        </dt>
        <dd>
          {{
            metric.key === "appCount"
              ? appList.length
              : (totals?.[metric.key] ?? "—")
          }}
        </dd>
      </div>
    </dl>
    <section aria-labelledby="my-apps">
      <h2 id="my-apps">我的应用</h2>
      <div class="app-grid">
        <AppEntry
          v-for="app in apps.visibleApps"
          :key="app.appKey"
          :app="app"
        />
      </div>
      <el-empty v-if="!apps.visibleApps.length" description="暂无应用" />
    </section>
  </div>
</template>

<style scoped>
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
