<script setup lang="ts">
import { ref, onBeforeMount } from "vue";
import { ElMessage } from "element-plus";
import { getUserDetail } from "@/api/user";
import type { UserPayload } from "@/api/user";
import type { RoleOption } from "@/api/role";
import { pItem } from "@Pcomponents";

const props = defineProps<{ type: string; id: number; roles: RoleOption[] }>();
const detailInfo = ref<UserPayload>({ name: "", avatar: "", username: "", role: "" });

const ready = ref(false);
onBeforeMount(async () => {
  const res = props.type === "add" ? null : await getUserDetail({ id: props.id }).catch(() => null);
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
      :showText="props.type === 'view'"
      :text="detailInfo.name"
    >
      <el-input v-model="detailInfo.name" placeholder="请输入姓名" />
    </p-item>
    <p-item
      label="头像"
      :showText="props.type === 'view'"
      :text="detailInfo.avatar"
    >
      <el-input v-model="detailInfo.avatar" placeholder="请输入头像地址" />
    </p-item>
    <p-item
      label="账号"
      :showText="props.type === 'view'"
      :text="detailInfo.username"
    >
      <el-input
        v-model="detailInfo.username"
        placeholder="请输入账号"
        :disabled="detailInfo.id === 1"
      />
    </p-item>
    <p-item v-show="props.type == 'add'" label="密码">
      <el-input v-model="detailInfo.password" placeholder="请输入密码" />
    </p-item>
    <p-item
      label="角色"
      :showText="props.type === 'view'"
      :text="
        roles.find(item => item.role_key === detailInfo.role)?.name ||
        detailInfo.role
      "
    >
      <el-select
        v-model="detailInfo.role"
        placeholder="请选择角色"
        :disabled="detailInfo.id === 1"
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
