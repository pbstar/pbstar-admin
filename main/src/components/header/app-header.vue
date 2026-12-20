<script setup lang="ts">
import {
  ElDropdown,
  ElDropdownItem,
  ElDropdownMenu,
  ElIcon,
} from "element-plus";
import { ArrowDown } from "@element-plus/icons-vue";
import { logout as requestLogout } from "@/api";
import { useRouter } from "vue-router";
import { logout, userInfo } from "@/session";
import { HOME_PATH } from "@/navigation/menus";
import defaultAvatar from "@/assets/imgs/user.png";
import AppSelect from "./app-select.vue";
import NotificationBell from "./notification-bell.vue";

const router = useRouter();
const title = import.meta.env.PUBLIC_TITLE;
async function signOut() {
  const res = await requestLogout().catch(() => null);
  if (res?.code === 200) await logout(router);
}
</script>

<template>
  <header class="topbar">
    <RouterLink class="brand" :to="HOME_PATH" :aria-label="title + ' 首页'">
      <img src="@/assets/imgs/logo.svg" alt="" width="30" height="30" />
      <span>{{ title }}</span>
    </RouterLink>
    <AppSelect />
    <div class="account">
      <NotificationBell />
      <el-dropdown trigger="click">
        <button
          class="header-action user-box"
          type="button"
          aria-label="账户菜单"
        >
          <img
            :src="userInfo?.avatar || defaultAvatar"
            alt=""
            width="28"
            height="28"
          />
          <span>{{ userInfo?.name || "管理员" }}</span>
          <el-icon size="12"><ArrowDown /></el-icon>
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
  padding: 0 var(--space-4);
  gap: var(--space-3);
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}
.brand {
  gap: var(--space-2);
  padding-right: var(--space-4);
  border-right: 1px solid var(--border);
  color: var(--text);
  font-size: var(--font-size-xl);
  font-weight: 650;
  text-decoration: none;
}
.account {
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
.topbar :deep(.header-action:is(:hover, [aria-expanded="true"])) {
  color: var(--primary-text);
  background: var(--primary-bg);
}
.user-box span {
  max-width: 10em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.user-box img {
  object-fit: cover;
  border-radius: 50%;
}
@media (max-width: 620px) {
  .brand span,
  .user-box span {
    display: none;
  }
  .topbar,
  .account {
    gap: var(--space-1);
  }
}
</style>
