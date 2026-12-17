import { bus } from "wujie";
import type { Router } from "vue-router";
import { ElMessage } from "element-plus";
import useSharedStore, { BUS_EVENTS } from "@Passets/stores/shared";
import { isCurrentSession, newVersion, sessionToken, sessionVersion } from "@Passets/request/session";
import { useAppsStore } from "@/navigation/apps";
import { loginByToken, type LoginResult } from "@/api";

export const isFreeLogin = import.meta.env.DEV && import.meta.env.PUBLIC_FREE_LOGIN === "T";

export function startSession(user: LoginResult) {
  newVersion();
  localStorage.setItem("p_token", user.token);
  useSharedStore().setUserInfo(user);
}

export function logout(router: Router) {
  localStorage.removeItem("p_token");
  localStorage.removeItem("p_session");
  useSharedStore().setUserInfo(null);
  useAppsStore().appKey = "";
  bus.$emit(BUS_EVENTS.SHARED_STATE_SYNC, { userInfo: null });
  return router.replace("/login");
}

export function expireSession(router: Router, version?: string) {
  // 旧应用没有版本参数，只接收其已清理凭据的通知。
  if (version === undefined) {
    if (sessionToken() || !useSharedStore().userInfo) return;
  } else if (!sessionToken() || version !== sessionVersion()) return;
  ElMessage.error("登录已失效，请重新登录");
  void logout(router);
}

async function restore(token: string, version: string) {
  const res = await loginByToken().catch(() => null);
  if (!isCurrentSession(token, version)) return "stale";
  if (res?.code !== 200 || !res.data?.token) return "unavailable";
  localStorage.setItem("p_token", res.data.token);
  useSharedStore().setUserInfo(res.data);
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
