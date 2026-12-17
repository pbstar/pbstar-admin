<script setup lang="ts">
import { ref, onBeforeMount } from "vue";
import { ElMessage } from "element-plus";
import { getPermissionList } from "@/modules/permission/api";
import type { PermissionItem } from "@/modules/permission/api";
import { getRoleDetail } from "./api";
import type { RolePayload } from "./api";
import { pItem } from "@Pcomponents";
import { apps } from "@Passets/constants/apps";

/** 权限树节点（tree-select 数据，value 为权限 key） */
interface PermissionTreeNode {
  label: string;
  value: string;
  disabled?: boolean;
  children?: PermissionTreeNode[];
}

/** 角色表单：permissions 在表单内为勾选的 key 数组，保存时 join 成逗号字符串 */
interface RoleForm {
  id: number;
  name: string;
  key: string;
  permissions: string[];
}

const props = defineProps<{ type: string; id: number }>();
const detailInfo = ref<RoleForm>({ id: 0, name: "", key: "", permissions: [] });
const permissionTree = ref<PermissionTreeNode[]>([]);

function buildTree(permissions: PermissionItem[]) {
  return apps.map<PermissionTreeNode>((app) => {
    const appPermissions = permissions.filter((item: PermissionItem) => item.appKey === app.appKey);
    const groups = appPermissions.filter((item: PermissionItem) => item.type === "group");
    return {
      label: app.name,
      value: `__app_${app.appKey}`,
      disabled: true,
      children: groups.map<PermissionTreeNode>((group) => ({
        label: group.name,
        value: `__group_${group.id}`,
        disabled: true,
        children: appPermissions
          .filter((item: PermissionItem) => item.groupId === group.id)
          .map((item: PermissionItem) => ({ label: item.name, value: item.key })),
      })),
    };
  });
}

const ready = ref(false);
onBeforeMount(async () => {
  const result = await Promise.all([
    getPermissionList(),
    props.type === "add" ? null : getRoleDetail({ id: props.id }),
  ]).catch(() => null);
  if (!result) return;
  const [options, res] = result;
  if (options.code !== 200) return ElMessage.error(options.msg || "获取选项失败");
  permissionTree.value = buildTree(options.data);
  if (res) {
    if (res.code !== 200 || res.data?.id !== props.id) return ElMessage.error(res.msg || "加载详情失败");
    detailInfo.value = { ...res.data, permissions: res.data.permissions?.split(",") || [] };
  }
  ready.value = true;
});

const getFormValue = (): RolePayload => {
  const permissions = detailInfo.value.permissions
    // 防御性过滤虚拟应用/分组节点（disabled 节点正常不会进入勾选值）
    .filter((v: string) => !v.startsWith("__app_") && !v.startsWith("__group_"))
    .join(",");
  return { ...detailInfo.value, permissions };
};

defineExpose({ ready, getFormValue });
</script>

<template>
  <div class="p-form-fields">
    <p-item
      label="角色名称"
      :showText="props.type === 'view'"
      :text="detailInfo.name"
    >
      <el-input v-model="detailInfo.name" placeholder="请输入角色名称" />
    </p-item>
    <p-item
      label="角色Key"
      :showText="props.type === 'view'"
      :text="detailInfo.key"
    >
      <el-input
        v-model="detailInfo.key"
        placeholder="请输入角色Key"
        :disabled="detailInfo.id === 1"
      />
    </p-item>
    <p-item
      label="权限"
      :showText="props.type === 'view'"
      :text="detailInfo.permissions.join(',')"
    >
      <el-tree-select
        v-model="detailInfo.permissions"
        :data="permissionTree"
        show-checkbox
        multiple
        :check-strictly="false"
        placeholder="请选择权限"
        :disabled="detailInfo.id === 1"
      />
    </p-item>
  </div>
</template>
