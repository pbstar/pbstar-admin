import { computed, shallowRef } from "vue";
import type { Router } from "vue-router";
import { ElMessage } from "element-plus";
import type { UserInfo } from "@Passets/types/user";
import { loginByToken, type LoginResult } from "@/api";
import {
  clearSession,
  isCurrentSession,
  readSession,
  saveSession,
  type Session,
} from "./storage";

export const userInfo = shallowRef<UserInfo | null>(null);
const permissions = computed(
  () =>
    new Set(userInfo.value?.permissions?.split(",").map((item) => item.trim())),
);

export function getUserInfo(): Readonly<UserInfo> | null {
  if (!userInfo.value) return null;
  // 只暴露约定字段，避免登录接口新增的私有数据随响应透传给子应用。
  const { id, name, avatar, username, role, permissions } = userInfo.value;
  return Object.freeze({ id, name, avatar, username, role, permissions });
}

export function hasPermission(key: string) {
  return (
    !!key &&
    (userInfo.value?.permissions === "all" || permissions.value.has(key))
  );
}

export function startSession(
  { token, ...user }: LoginResult,
  version?: string,
) {
  saveSession(token, version);
  userInfo.value = user;
}

export function logout(router: Router) {
  clearSession();
  userInfo.value = null;
  return router.replace("/login");
}

export function expireSession(router: Router, version: string) {
  if (readSession()?.version !== version) return;
  ElMessage.error("登录已失效，请重新登录");
  void logout(router);
}

async function restore(session: Session) {
  const res = await loginByToken().catch(() => null);
  if (!isCurrentSession(session)) return "stale";
  if (res?.code !== 200 || !res.data?.token) return "unavailable";
  startSession(res.data, session.version);
  return "ready";
}

let pending:
  { session: Session; promise: ReturnType<typeof restore> } | undefined;

export function restoreSession(session: Session) {
  if (
    pending?.session.token === session.token &&
    pending.session.version === session.version
  )
    return pending.promise;
  const promise = restore(session).finally(() => {
    if (pending?.promise === promise) pending = undefined;
  });
  pending = { session, promise };
  return promise;
}
