<script setup lang="ts">
import { computed, ref, onBeforeMount } from "vue";
import { getPersonDetail, type PersonPayload } from "@/api/person";
import { pItem } from "@Pcomponents";
import { booleanOptions, ethnicOptions, sexOptions, getOptionLabel } from "@/constants/person";

const props = defineProps<{ type: "add" | "edit" | "view"; id: number }>();
const view = computed(() => props.type === "view");
const detailInfo = ref<PersonPayload>({ name: "", age: 0, sex: "", ethnic: "", isHealthy: "" });

const ready = ref(props.type === "add");
const error = ref("");
onBeforeMount(async () => {
  if (ready.value) return;
  const res = await getPersonDetail({ id: props.id }).catch(() => null);
  if (res?.code !== 200 || res.data?.id !== props.id) {
    error.value = res?.msg || "加载详情失败";
    return;
  }
  detailInfo.value = res.data;
  ready.value = true;
});

defineExpose({ ready, getFormValue: () => detailInfo.value });
</script>

<template>
  <el-empty v-if="error" :description="error" />
  <div v-else v-loading="!ready" class="p-form-fields">
    <p-item
      label="姓名"
      :isRequired="!view"
      :showText="view"
      :text="detailInfo.name"
    >
      <el-input v-model="detailInfo.name" placeholder="请输入姓名" />
    </p-item>
    <p-item
      label="年龄"
      :isRequired="!view"
      :showText="view"
      :text="detailInfo.age"
    >
      <el-input-number v-model="detailInfo.age" placeholder="请输入年龄" />
    </p-item>
    <p-item
      label="性别"
      :isRequired="!view"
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
      :isRequired="!view"
      :showText="view"
      :text="getOptionLabel(booleanOptions, detailInfo.isHealthy)"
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
