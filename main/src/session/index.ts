import { computed, shallowRef } from "vue";
import type { Router } from "vue-router";
import { ElMessage } from "element-plus";
import { isCurrentSession, newVersion, sessionToken, sessionVersion } from "@Passets/request/session";
import { loginByToken, type LoginResult, type UserInfo } from "@/api";

export const isFreeLogin = import.meta.env.DEV && import.meta.env.PUBLIC_FREE_LOGIN === "T";

export const userInfo = shallowRef<UserInfo | null>(null);
const permissions = computed(() => new Set(userInfo.value?.permissions?.split(",").map(item => item.trim())));

export function can(key: string) {
  return !!key && (userInfo.value?.permissions === "all" || permissions.value.has(key));
}

function saveUser({ token, id, name, avatar, username, role, permissions }: LoginResult) {
  localStorage.setItem("p_token", token);
  userInfo.value = { id, name, avatar, username, role, permissions };
}

export function startSession(user: LoginResult) {
  newVersion();
  saveUser(user);
}

export function logout(router: Router) {
  localStorage.removeItem("p_token");
  localStorage.removeItem("p_session");
  userInfo.value = null;
  return router.replace("/login");
}

export function expireSession(router: Router, version: string) {
  if (!sessionToken() || version !== sessionVersion()) return;
  ElMessage.error("登录已失效，请重新登录");
  void logout(router);
}

async function restore(token: string, version: string) {
  const res = await loginByToken().catch(() => null);
  if (!isCurrentSession(token, version)) return "stale";
  if (res?.code !== 200 || !res.data?.token) return "unavailable";
  saveUser(res.data);
  return "ready";
}

let pending: { token: string; version: string; promise: ReturnType<typeof restore> } | undefined;

export function restoreSession(token: string) {
  if (!sessionVersion()) newVersion();
  const version = sessionVersion();
  if (pending?.token === token && pending.version === version) return pending.promise;
  const promise = restore(token, version).finally(() => {
    if (pending?.promise === promise) pending = undefined;
  });
  pending = { token, version, promise };
  return promise;
}
