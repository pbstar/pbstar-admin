<script setup lang="ts">
import {
  ElInput,
  ElMessage,
  ElInputNumber,
  ElSelect,
  ElTag,
  vLoading,
} from "element-plus";
import { computed, ref, onBeforeMount } from "vue";
import { getPersonDetail, type PersonPayload } from "@/api/person";
import { PItem } from "@Pcomponents";
import {
  healthOptions,
  ethnicOptions,
  sexOptions,
  getOptionLabel,
} from "@/constants/person";

const props = defineProps<{ type: string; id: number }>();
const isView = computed(() => props.type === "view");
const detailInfo = ref<PersonPayload>({
  name: "",
  age: 0,
  sex: "",
  ethnic: "",
  isHealthy: "",
});

const ready = ref(props.type === "add");
const loading = ref(!ready.value);

onBeforeMount(async () => {
  if (ready.value) return;
  const res = await getPersonDetail(props.id).catch(() => null);
  loading.value = false;
  if (!res) return;
  if (res.code !== 200 || !res.data)
    return ElMessage.error(res.msg || "加载详情失败");
  detailInfo.value = res.data;
  ready.value = true;
});

defineExpose({ ready, detailInfo });
</script>

<template>
  <div v-if="loading || ready" v-loading="loading" :class="{ profile: isView }">
    <p-item label="姓名" required :is-view="isView" :text="detailInfo.name">
      <el-input v-model="detailInfo.name" placeholder="请输入姓名" />
    </p-item>
    <p-item label="年龄" required :is-view="isView" :text="detailInfo.age">
      <el-input-number
        v-model="detailInfo.age"
        controls-position="right"
        placeholder="请输入年龄"
      />
    </p-item>
    <p-item
      label="性别"
      required
      :is-view="isView"
      :text="getOptionLabel(sexOptions, detailInfo.sex)"
    >
      <el-select
        v-model="detailInfo.sex"
        placeholder="请选择性别"
        :options="sexOptions"
      />
    </p-item>
    <p-item label="民族" :is-view="isView" :text="detailInfo.ethnic">
      <el-select
        v-model="detailInfo.ethnic"
        filterable
        clearable
        placeholder="请选择民族"
        :options="ethnicOptions"
      />
    </p-item>
    <p-item label="是否健康" required :is-view="isView">
      <template v-if="detailInfo.isHealthy" #view>
        <el-tag :type="detailInfo.isHealthy === '1' ? 'success' : 'info'">
          {{ getOptionLabel(healthOptions, detailInfo.isHealthy) }}
        </el-tag>
      </template>
      <el-select
        v-model="detailInfo.isHealthy"
        placeholder="请选择"
        :options="healthOptions"
      />
    </p-item>
  </div>
</template>

<style scoped>
.profile {
  --p-item-spacing: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 118px), 1fr));
  gap: var(--space-5);
  padding: var(--space-5);
  border-radius: var(--radius-md);
  background: var(--background);
}
</style>
