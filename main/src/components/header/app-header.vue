<script setup lang="ts">
import { PIcon } from "@Pcomponents";
import {
  ElAvatar,
  ElDropdown,
  ElDropdownItem,
  ElDropdownMenu,
  ElMessage,
} from "element-plus";
import { logout as requestLogout } from "@/api";
import { computed } from "vue";
import { useRouter } from "vue-router";
import { logout, userInfo } from "@/session";
import { HOME_PATH } from "@/navigation/menus";
import defaultAvatar from "@/assets/imgs/user.png";
import AppSelect from "./app-select.vue";
import NotificationBell from "./notification-bell.vue";

const router = useRouter();
const title = import.meta.env.PUBLIC_TITLE;
const displayName = computed(() => userInfo.value?.name || "管理员");

async function signOut() {
  const res = await requestLogout().catch(() => null);
  if (!res) return;
  if (res.code !== 200) return ElMessage.error(res.msg || "退出登录失败");
  await logout(router);
}
</script>

<template>
  <header class="topbar">
    <RouterLink class="brand" :to="HOME_PATH">
      <img src="@/assets/imgs/logo.svg" alt="" width="30" height="30" />
      <span :title="title">{{ title }}</span>
    </RouterLink>
    <AppSelect />
    <div class="account">
      <NotificationBell />
      <el-dropdown trigger="click">
        <button class="header-action" type="button">
          <el-avatar :src="userInfo?.avatar || defaultAvatar" :size="28">{{
            displayName.slice(0, 1)
          }}</el-avatar>
          <span class="username" :title="displayName">{{ displayName }}</span>
          <p-icon size="12" name="ArrowDown" />
        </button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="$router.push('/admin/pUser')"
              >个人资料</el-dropdown-item
            >
            <el-dropdown-item @click="signOut">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>

<style scoped>
.topbar,
.brand,
.account,
.topbar :deep(.header-action) {
  display: flex;
  align-items: center;
}
.topbar {
  min-width: 0;
  padding: 0 var(--space-4);
  gap: var(--space-3);
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}
.brand {
  min-width: 0;
  max-width: 35%;
  gap: var(--space-2);
  padding-right: var(--space-4);
  border-right: 1px solid var(--border);
  color: var(--text);
  font-size: var(--font-size-xl);
  font-weight: 650;
  text-decoration: none;
}
.account {
  flex: none;
  margin-left: auto;
  gap: var(--space-3);
}
.topbar :deep(.header-action) {
  height: 36px;
  background: transparent;
  transition:
    background-color 0.15s,
    color 0.15s;
  gap: var(--space-2);
  padding: 0 var(--space-2);
  border: 0;
  border-radius: var(--radius-sm);
  color: var(--text);
  font: inherit;
  font-size: var(--font-size-sm);
  cursor: pointer;
}
.topbar :deep(.header-action:hover) {
  color: var(--primary-text);
  background: var(--primary-bg);
}
.brand span,
.username {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.username {
  max-width: 10em;
}
@media (max-width: 620px) {
  .brand span,
  .username {
    display: none;
  }
  .brand {
    flex: none;
    padding-right: var(--space-2);
  }
  .topbar,
  .account {
    gap: var(--space-1);
  }
  .topbar {
    padding-inline: var(--space-2);
  }
}
</style>
