<script setup lang="ts">
import { ElButton, ElEmpty, ElInput, ElSelect, vLoading } from "element-plus";
import { computed, onBeforeMount, onBeforeUnmount, ref, watch } from "vue";
import { getUserDetail, type UserPayload } from "@/api/user";
import type { RoleOption } from "@/api/role";
import { PItem } from "@Pcomponents";

const props = defineProps<{
  type: "add" | "edit" | "view";
  id: number;
  roles: RoleOption[];
}>();
const view = computed(() => props.type === "view");
const detailInfo = ref<UserPayload>({
  name: "",
  avatar: "",
  username: "",
  role: "",
});
const roleName = computed(
  () => props.roles.find((item) => item.key === detailInfo.value.role)?.name,
);
const ready = ref(props.type === "add");
const error = ref("");

const { emitEvent, onEvent, isDrawer, hasPermission } = window.$wujie!.props;
if (view.value && !isDrawer && hasPermission("system_userPermission")) {
  // 先打开详情或先打开权限查询，都只同步当前正在查看的账号。
  const sendUsername = () => {
    if (ready.value) emitEvent("system:user-viewed", detailInfo.value.username);
  };
  watch(ready, sendUsername);
  onBeforeUnmount(onEvent("system:permission-query-ready", sendUsername));
}

async function load() {
  if (ready.value) return;
  error.value = "";
  const res = await getUserDetail(props.id).catch(() => null);
  if (res?.code !== 200 || !res.data) {
    error.value = res?.msg || "加载详情失败";
    return;
  }
  detailInfo.value = res.data;
  ready.value = true;
}

onBeforeMount(load);
defineExpose({ ready, detailInfo });
</script>

<template>
  <el-empty v-if="error" :description="error"
    ><el-button @click="load">重试</el-button></el-empty
  >
  <div v-else v-loading="!ready" class="p-form-fields">
    <p-item label="姓名" required :view="view" :text="detailInfo.name">
      <el-input v-model="detailInfo.name" placeholder="请输入姓名" />
    </p-item>
    <p-item label="头像地址" :view="view" :text="detailInfo.avatar">
      <el-input v-model="detailInfo.avatar" placeholder="请输入头像地址" />
    </p-item>
    <p-item label="账号" required :view="view" :text="detailInfo.username">
      <el-input
        v-model="detailInfo.username"
        placeholder="请输入账号"
        :disabled="id === 1"
      />
    </p-item>
    <p-item v-if="type === 'add'" label="密码" required>
      <el-input
        v-model="detailInfo.password"
        type="password"
        show-password
        autocomplete="new-password"
        placeholder="请输入密码"
      />
    </p-item>
    <p-item
      label="角色"
      required
      :view="view"
      :text="roleName ?? detailInfo.role"
    >
      <el-select
        v-model="detailInfo.role"
        placeholder="请选择角色"
        :disabled="id === 1"
        :options="roles"
        :props="{ label: 'name', value: 'key' }"
      />
    </p-item>
  </div>
</template>
