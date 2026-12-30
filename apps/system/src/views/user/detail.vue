<script setup lang="ts">
import {
  ElAvatar,
  ElInput,
  ElMessage,
  ElSelect,
  ElTag,
  vLoading,
} from "element-plus";
import { computed, onBeforeMount, onBeforeUnmount, ref, watch } from "vue";
import { getUserDetail, type UserPayload } from "@/api/user";
import type { RoleOption } from "@/api/role";
import { PItem } from "@Pcomponents";

const props = defineProps<{
  type: string;
  id: number;
  roles: RoleOption[];
}>();
const isView = computed(() => props.type === "view");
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
const loading = ref(!ready.value);

const { emitEvent, onEvent, hasPermission } = window.$wujie!.props;
if (isView.value && hasPermission("system_userPermission")) {
  // 先打开详情或先打开权限查询，都只同步当前正在查看的账号。
  const sendUsername = () => {
    if (ready.value) emitEvent("system:user-viewed", detailInfo.value.username);
  };
  watch(ready, sendUsername);
  const stop = onEvent("system:permission-query-ready", sendUsername);
  onBeforeUnmount(stop);
}

onBeforeMount(async () => {
  if (ready.value) return;
  const res = await getUserDetail(props.id).catch(() => null);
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
  <div v-if="loading || ready" v-loading="loading">
    <p-item label="姓名" required :is-view="isView" :text="detailInfo.name">
      <el-input v-model="detailInfo.name" placeholder="请输入姓名" />
    </p-item>
    <p-item label="头像地址" :is-view="isView">
      <template v-if="detailInfo.avatar" #view>
        <el-avatar :src="detailInfo.avatar" :size="40" aria-hidden="true">{{
          detailInfo.name.slice(0, 1)
        }}</el-avatar>
        <span>{{ detailInfo.avatar }}</span>
      </template>
      <el-input v-model="detailInfo.avatar" placeholder="请输入头像地址" />
    </p-item>
    <p-item label="账号" required :is-view="isView" :text="detailInfo.username">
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
    <p-item label="角色" required :is-view="isView">
      <template v-if="detailInfo.role" #view>
        <el-tag>{{ roleName ?? detailInfo.role }}</el-tag>
      </template>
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
