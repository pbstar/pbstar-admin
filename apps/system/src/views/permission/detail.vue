<script setup lang="ts">
import {
  ElInput,
  ElMessage,
  ElRadio,
  ElRadioGroup,
  ElSelect,
  ElTag,
  vLoading,
} from "element-plus";
import { computed, ref, onBeforeMount } from "vue";
import {
  getPermissionList,
  getPermissionDetail,
  type PermissionPayload,
} from "@/api/permission";
import { permissionTypes } from "@/constants/permission";
import { PItem } from "@Pcomponents";

const props = defineProps<{
  type: string;
  id: number;
  appKey: string;
}>();
const isView = computed(() => props.type === "view");
const detailInfo = ref<PermissionPayload>({
  type: "menu",
  appKey: props.appKey,
  key: "",
  name: "",
  remark: "",
});
const groups = ref<{ name: string; id: number }[]>([]);
const group = computed(() =>
  groups.value.find((item) => item.id === detailInfo.value.groupId),
);
const ready = ref(false);
const loading = ref(true);

onBeforeMount(async () => {
  const result = await Promise.all([
    getPermissionList({ appKey: props.appKey, type: "group" }),
    props.type === "add" ? null : getPermissionDetail(props.id),
  ]).catch(() => null);
  loading.value = false;
  if (!result) return;
  const [options, res] = result;
  if (options.code !== 200)
    return ElMessage.error(options.msg || "加载分组失败");
  groups.value = options.data;
  if (res && (res.code !== 200 || !res.data))
    return ElMessage.error(res.msg || "加载详情失败");
  if (res) detailInfo.value = res.data;
  ready.value = true;
});

function getFormValue() {
  const info = detailInfo.value;
  if (!info.name?.trim()) {
    ElMessage.warning("请输入名称");
    return;
  }
  if (info.type === "group") return { ...info, key: "", groupId: 0 };
  if (!group.value || !info.key?.trim()) {
    ElMessage.warning("请选择所属分组并填写权限标识");
    return;
  }
  return { ...info, key: info.key.trim() };
}

defineExpose({ ready, getFormValue });
</script>

<template>
  <div v-if="loading || ready" v-loading="loading">
    <p-item label="类型" :is-view="isView" :text="detailInfo.type">
      <template
        v-if="detailInfo.type && permissionTypes[detailInfo.type]"
        #view
      >
        <el-tag :type="permissionTypes[detailInfo.type].tag">
          {{ permissionTypes[detailInfo.type].label }}
        </el-tag>
      </template>
      <el-radio-group v-model="detailInfo.type" :disabled="type === 'edit'">
        <el-radio
          v-for="(item, value) in permissionTypes"
          :key="value"
          :value="value"
          >{{ item.label }}</el-radio
        >
      </el-radio-group>
    </p-item>
    <p-item
      v-if="detailInfo.type !== 'group'"
      label="所属分组"
      required
      :is-view="isView"
      :text="group?.name"
    >
      <el-select
        v-model="detailInfo.groupId"
        placeholder="请选择所属分组"
        :options="groups"
        :props="{ label: 'name', value: 'id' }"
      />
    </p-item>
    <p-item label="名称" required :is-view="isView" :text="detailInfo.name">
      <el-input v-model="detailInfo.name" placeholder="请输入名称" />
    </p-item>
    <p-item
      v-if="detailInfo.type !== 'group'"
      label="权限标识"
      required
      :is-view="isView"
      :text="detailInfo.key"
    >
      <el-input
        v-model="detailInfo.key"
        placeholder="请输入权限标识，如 system_user"
      />
    </p-item>
    <p-item label="备注" :is-view="isView" :text="detailInfo.remark">
      <el-input
        v-model="detailInfo.remark"
        type="textarea"
        :rows="3"
        placeholder="请输入备注"
      />
    </p-item>
  </div>
</template>
