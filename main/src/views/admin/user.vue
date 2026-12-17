<template>
  <div class="page">
    <p-title title="个人资料" />
    <div class="content">
      <div class="info">
        <div class="form">
          <p-item class="item" label="姓名" isRequired>
            <el-input v-model="detailInfo.name" placeholder="请输入姓名" />
          </p-item>
          <p-item class="item" label="头像">
            <el-input
              v-model="detailInfo.avatar"
              placeholder="请输入头像地址"
            />
          </p-item>
          <p-item class="item" label="账号" isRequired>
            <el-input v-model="detailInfo.username" placeholder="请输入账号" />
          </p-item>
          <p-item class="item" label="密码">
            <el-input
              v-model="detailInfo.password"
              placeholder="如需修改密码，请输入新密码"
            />
          </p-item>
        </div>
      </div>
      <div class="btn">
        <el-button
          type="primary"
          :loading="saving"
          :disabled="saving"
          @click="toSave"
        >
          保存
        </el-button>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { updateMyInfo } from "@/api";
import type { UpdateMyInfoPayload } from "@/api";
import { pTitle, pItem } from "@Pcomponents";
import { useRouter } from "vue-router";
import { logout, userInfo } from "@/session";

const router = useRouter();
const { name = "", avatar = "", username = "" } = userInfo.value ?? {};
const detailInfo = ref<UpdateMyInfoPayload>({ name, avatar, username, password: "" });
const saving = ref(false);

async function toSave() {
  if (saving.value) return;
  saving.value = true;
  const res = await updateMyInfo(detailInfo.value).catch(() => null);
  saving.value = false;
  if (!res) return;
  if (res.code !== 200) return ElMessage.error(res.msg || "修改失败");
  ElMessage.success("修改成功，请重新登录");
  await logout(router);
}
</script>
<style lang="scss" scoped>
.page {
  width: 100%;
  padding: 0 10px 10px;
  background-color: var(--c-bg);
  .content {
    width: 100%;
    padding: 20px 0;
    .info {
      width: 360px;
      max-width: 100%;
      .form {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;

        .item {
          width: 100%;
        }
      }
    }
    .btn {
      width: 270px;
      margin-top: 10px;
      display: flex;
      justify-content: center;
    }
  }
}
</style>
