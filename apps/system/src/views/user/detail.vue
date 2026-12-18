<script setup lang="ts">
import {
  ElButton,
  ElEmpty,
  ElInput,
  ElOption,
  ElSelect,
  vLoading,
} from "element-plus";
import { computed, onBeforeMount, ref } from "vue";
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
  () =>
    props.roles.find((item) => item.role_key === detailInfo.value.role)?.name,
);
const ready = ref(props.type === "add");
const error = ref("");

async function load() {
  if (ready.value) return;
  error.value = "";
  const res = await getUserDetail({ id: props.id }).catch(() => null);
  if (res?.code !== 200 || res.data?.id !== props.id) {
    error.value = res?.msg || "加载详情失败";
    return;
  }
  detailInfo.value = res.data;
  ready.value = true;
}

onBeforeMount(load);
defineExpose({ ready, getFormValue: () => detailInfo.value });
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
      >
        <el-option
          v-for="item in roles"
          :key="item.role_key"
          :label="item.name"
          :value="item.role_key"
        />
      </el-select>
    </p-item>
  </div>
</template>
