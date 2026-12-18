<script setup lang="ts">
import {
  ElButton,
  ElEmpty,
  ElInput,
  ElTreeSelect,
  vLoading,
} from "element-plus";
import { computed, ref, onBeforeMount } from "vue";
import { getPermissionList, type PermissionItem } from "@/api/permission";
import { getRoleDetail, type RoleItem, type RolePayload } from "@/api/role";
import { PItem } from "@Pcomponents";
import { permissionRows } from "@/permissions";
import { apps } from "@Passets/constants/apps";

// 表单多选使用数组，提交时再拼成接口要求的字符串。
type RoleForm = Omit<RoleItem, "permissions"> & { permissions: string[] };

const props = defineProps<{ type: "add" | "edit" | "view"; id: number }>();
const detailInfo = ref<RoleForm>({ id: 0, name: "", key: "", permissions: [] });
const view = computed(() => props.type === "view");
const options = ref<PermissionItem[]>([]);
const permissionTree = computed(() => buildTree(options.value));
const permissionNames = computed(() => {
  if (props.id === 1) return "全部权限";
  const labels = new Map(options.value.map((item) => [item.key, item.name]));
  return detailInfo.value.permissions
    .map((key) => labels.get(key) ?? key)
    .join("、");
});

function buildTree(permissions: PermissionItem[]) {
  const groups = permissionRows(permissions).filter(
    (item) => item.type === "group",
  );
  return apps.map((app) => ({
    label: app.name,
    value: `__app_${app.appKey}`,
    disabled: true,
    children: groups
      .filter((group) => group.appKey === app.appKey)
      .map((group) => ({
        label: group.name,
        value: `__group_${group.id}`,
        disabled: true,
        children: group.children?.map((item) => ({
          label: item.name,
          value: item.key,
        })),
      })),
  }));
}

const ready = ref(false);
const error = ref("");
async function load() {
  error.value = "";
  const result = await Promise.all([
    getPermissionList(),
    props.type === "add" ? null : getRoleDetail({ id: props.id }),
  ]).catch(() => null);
  if (!result || result[0].code !== 200) {
    error.value = result?.[0].msg || "加载权限失败";
    return;
  }
  const [permissions, res] = result;
  options.value = permissions.data;
  if (res && (res.code !== 200 || res.data?.id !== props.id)) {
    error.value = res.msg || "加载详情失败";
    return;
  }
  if (res)
    detailInfo.value = {
      ...res.data,
      permissions: res.data.permissions.split(",").filter(Boolean),
    };
  ready.value = true;
}

onBeforeMount(load);
function getFormValue(): RolePayload {
  const info = detailInfo.value;
  const keys = new Set(options.value.map((item) => item.key));
  const permissions =
    props.id === 1
      ? "all"
      : info.permissions.filter((key) => keys.has(key)).join(",");
  return { ...info, permissions };
}
defineExpose({ ready, getFormValue });
</script>

<template>
  <el-empty v-if="error" :description="error"
    ><el-button @click="load">重试</el-button></el-empty
  >
  <div v-else v-loading="!ready" class="p-form-fields">
    <p-item label="角色名称" required :view="view" :text="detailInfo.name">
      <el-input v-model="detailInfo.name" placeholder="请输入角色名称" />
    </p-item>
    <p-item label="角色标识" required :view="view" :text="detailInfo.key">
      <el-input
        v-model="detailInfo.key"
        placeholder="请输入角色标识"
        :disabled="id === 1"
      />
    </p-item>
    <p-item label="权限" :view="view || id === 1" :text="permissionNames">
      <el-tree-select
        v-model="detailInfo.permissions"
        :data="permissionTree"
        show-checkbox
        multiple
        collapse-tags
        collapse-tags-tooltip
        :max-collapse-tags="3"
        placeholder="请选择权限"
      />
    </p-item>
  </div>
</template>
