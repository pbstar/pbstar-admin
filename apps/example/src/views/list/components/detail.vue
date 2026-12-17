<script setup lang="ts">
import { computed, ref, onBeforeMount } from "vue";
import { ElMessage } from "element-plus";
import { getPersonDetail } from "@/api/person";
import type { PersonPayload } from "@/api/person";
import { pItem } from "@Pcomponents";
import { booleanOptions, ethnicOptions, sexOptions, getOptionLabel } from "@/constants/options";

const props = defineProps<{ type: string; id: number }>();
const view = computed(() => props.type === "view");
const detailInfo = ref<PersonPayload>({ name: "", age: 0, sex: "", ethnic: "", isHealthy: "" });

const ready = ref(false);
onBeforeMount(async () => {
  const res = props.type === "add" ? null : await getPersonDetail({ id: props.id }).catch(() => null);
  if (!res && props.type !== "add") return;
  if (res) {
    if (res.code !== 200 || res.data?.id !== props.id) return ElMessage.error(res.msg || "加载详情失败");
    detailInfo.value = res.data;
  }
  ready.value = true;
});

defineExpose({ ready, getFormValue: () => detailInfo.value });
</script>

<template>
  <div class="p-form-fields">
    <p-item
      label="姓名"
      isRequired
      :showText="view"
      :text="detailInfo.name"
    >
      <el-input v-model="detailInfo.name" placeholder="请输入姓名" />
    </p-item>
    <p-item
      label="年龄"
      isRequired
      :showText="view"
      :text="detailInfo.age"
    >
      <el-input-number v-model="detailInfo.age" placeholder="请输入年龄" />
    </p-item>
    <p-item
      label="性别"
      isRequired
      :showText="view"
      :text="getOptionLabel(sexOptions, detailInfo.sex)"
    >
      <el-select v-model="detailInfo.sex" placeholder="请选择性别">
        <el-option
          v-for="item in sexOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </p-item>
    <p-item
      label="民族"
      :showText="view"
      :text="detailInfo.ethnic"
    >
      <el-select v-model="detailInfo.ethnic" placeholder="请选择民族">
        <el-option
          v-for="item in ethnicOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </p-item>
    <p-item
      label="是否健康"
      :showText="view"
      :text="detailInfo.isHealthy"
    >
      <el-select v-model="detailInfo.isHealthy" placeholder="请选择">
        <el-option
          v-for="item in booleanOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </p-item>
  </div>
</template>
