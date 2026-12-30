<script setup lang="ts">
import { ElAvatar, ElButton, ElInput, ElMessage } from "element-plus";
import { ref } from "vue";
import { useRouter } from "vue-router";
import { updateMyInfo } from "@/api";
import { PTitle, PItem } from "@Pcomponents";
import { logout, userInfo } from "@/session";
import defaultAvatar from "@/assets/imgs/user.png";

const router = useRouter();
const { name = "", avatar = "", username = "" } = userInfo.value ?? {};
const form = ref({ name, avatar, username, password: "" });
const saving = ref(false);

async function save() {
  if (saving.value) return;
  if (!form.value.name.trim() || !form.value.username.trim())
    return ElMessage.warning("请填写姓名和账号");
  saving.value = true;
  const res = await updateMyInfo(form.value).catch(() => null);
  saving.value = false;
  if (!res) return;
  if (res.code !== 200) return ElMessage.error(res.msg || "修改失败");
  ElMessage.success("修改成功，请重新登录");
  await logout(router);
}
</script>

<template>
  <div class="p-page">
    <p-title title="个人资料" icon="User" />
    <form @submit.prevent="save">
      <div class="identity">
        <el-avatar :size="56" :src="avatar || defaultAvatar">{{
          name.slice(0, 1)
        }}</el-avatar>
        <div>
          <strong>{{ name }}</strong>
          <p>{{ username }}</p>
        </div>
      </div>
      <div class="names">
        <p-item label="姓名" required
          ><el-input v-model="form.name" autocomplete="name"
        /></p-item>
        <p-item label="账号" required
          ><el-input v-model="form.username" autocomplete="username"
        /></p-item>
      </div>
      <p-item label="头像地址">
        <el-input
          v-model="form.avatar"
          clearable
          placeholder="请输入头像地址"
        />
      </p-item>
      <p-item label="新密码">
        <el-input
          v-model="form.password"
          type="password"
          autocomplete="new-password"
          show-password
          placeholder="留空则保留当前密码"
        />
      </p-item>
      <div class="actions">
        <el-button type="primary" native-type="submit" :loading="saving"
          >保存修改</el-button
        >
        <span>保存后需要重新登录</span>
      </div>
    </form>
  </div>
</template>

<style scoped>
form {
  --p-item-spacing: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--content-spacing);
  width: min(100%, 640px);
}
.identity,
.actions {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}
.actions {
  flex-wrap: wrap;
}
.identity {
  padding: var(--space-4);
  background: var(--background);
  border-radius: var(--radius-md);
}
.identity div {
  min-width: 0;
  overflow-wrap: anywhere;
}
.identity .el-avatar {
  flex: none;
}
.identity p {
  margin-top: var(--space-1);
}
.names {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
  gap: var(--space-4);
}
p,
span {
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
}
</style>
