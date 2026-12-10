<script setup lang="ts">
import { ref, onBeforeMount } from "vue";
import { ElMessage } from "element-plus";
import { getUserDetail } from "@/api/user";
import type { UserPayload } from "@/api/user";
import { getAllRoles } from "@/api/role";
import type { RoleOption } from "@/api/role";
import { pItem } from "@Pcomponents";

const props = defineProps({
  type: {
    type: String,
    default: "",
  },
  id: {
    type: Number,
    default: 0,
  },
});
const detailInfo = ref<UserPayload>({ name: "", avatar: "", username: "", role: "" });
const roleList = ref<{ label: string; value: string }[]>([]);

onBeforeMount(() => {
  getRoleList();
  if (props.type == "view" || props.type == "edit") {
    getDetailInfo();
  }
});
const getRoleList = () => {
  getAllRoles()
    .then((res) => {
      if (res.code === 200 && res.data) {
        roleList.value = res.data.map((item: RoleOption) => {
          return {
            label: item.name,
            value: item.role_key,
          };
        });
      } else {
        ElMessage.error(res.msg || "获取角色列表失败");
      }
    });
};
const getDetailInfo = () => {
  getUserDetail({ id: props.id })
    .then((res) => {
      if (res && res.code == 200) {
        detailInfo.value = res.data;
      } else {
        ElMessage.error(res.msg || "操作异常");
      }
    });
};
const getFormValue = () => {
  return detailInfo.value;
};

defineExpose({
  getFormValue,
});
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
        roleList.find((item) => item.value == detailInfo.role)?.label ||
        detailInfo.role
      "
    >
      <el-select
        v-model="detailInfo.role"
        placeholder="请选择角色"
        :disabled="detailInfo.id === 1"
      >
        <el-option
          v-for="item in roleList"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </p-item>
  </div>
</template>
