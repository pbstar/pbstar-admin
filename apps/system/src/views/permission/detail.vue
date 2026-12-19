<script setup lang="ts">
import {
  ElButton,
  ElEmpty,
  ElInput,
  ElMessage,
  ElOption,
  ElRadio,
  ElRadioGroup,
  ElSelect,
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
  type: "add" | "edit" | "view";
  id: number;
  appKey: string;
}>();
const view = computed(() => props.type === "view");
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
const error = ref("");

async function load() {
  error.value = "";
  const result = await Promise.all([
    getPermissionList({ appKey: props.appKey, type: "group" }),
    props.type === "add" ? null : getPermissionDetail({ id: props.id }),
  ]).catch(() => null);
  if (!result || result[0].code !== 200) {
    error.value = result?.[0].msg || "加载分组失败";
    return;
  }
  const [options, res] = result;
  groups.value = options.data;
  if (res && (res.code !== 200 || res.data?.id !== props.id)) {
    error.value = res.msg || "加载详情失败";
    return;
  }
  if (res) detailInfo.value = res.data;
  ready.value = true;
}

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

onBeforeMount(load);
defineExpose({ ready, getFormValue });
</script>

<template>
  <el-empty v-if="error" :description="error"
    ><el-button @click="load">重试</el-button></el-empty
  >
  <div v-else v-loading="!ready" class="p-form-fields">
    <p-item
      label="类型"
      :view="view"
      :text="detailInfo.type && permissionTypes[detailInfo.type].label"
    >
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
      :view="view"
      :text="group?.name"
    >
      <el-select v-model="detailInfo.groupId" placeholder="请选择所属分组">
        <el-option
          v-for="item in groups"
          :key="item.id"
          :label="item.name"
          :value="item.id"
        />
      </el-select>
    </p-item>
    <p-item label="名称" required :view="view" :text="detailInfo.name">
      <el-input v-model="detailInfo.name" placeholder="请输入名称" />
    </p-item>
    <p-item
      v-if="detailInfo.type !== 'group'"
      label="权限标识"
      required
      :view="view"
      :text="detailInfo.key"
    >
      <el-input
        v-model="detailInfo.key"
        placeholder="请输入权限标识，如 system_user"
      />
    </p-item>
    <p-item label="备注" :view="view" :text="detailInfo.remark">
      <el-input
        v-model="detailInfo.remark"
        type="textarea"
        :rows="3"
        placeholder="请输入备注"
      />
    </p-item>
  </div>
</template>
