import apps from "../../../apps/apps.json" with { type: "json" };
import { ok, fail } from "../utils";
import { users } from "./user";
import { roles } from "./role";

function buildUserInfo(userId: number) {
  const user = users.find((u) => u.id === userId);
  if (!user) return null;
  const role = roles.find((r) => r.key === user.role);
  return {
    token: `mock-token-${user.id}`,
    id: user.id,
    name: user.name,
    avatar: user.avatar,
    username: user.username,
    role: user.role,
    permissions: role?.permissions || "",
  };
}

export function login(data: { username?: string; password?: string }) {
  const user = users.find(
    (u) => u.username === data?.username && u.password === data?.password,
  );
  if (!user) return fail("账号或密码错误");
  return ok(buildUserInfo(user.id));
}

export function loginByToken(_data: unknown, currentUserId: number) {
  if (!currentUserId) return fail("登录已失效，请重新登录");
  const info = buildUserInfo(currentUserId);
  if (!info) return fail("登录已失效，请重新登录");
  return ok(info);
}

export function logout() {
  return ok(null);
}

export function updateMyInfo(data: { name?: string; avatar?: string; username?: string; password?: string }, currentUserId: number) {
  const user = users.find((u) => u.id === currentUserId);
  if (!user) return fail("登录已失效，请重新登录");
  user.name = data?.name ?? user.name;
  user.avatar = data?.avatar ?? user.avatar;
  user.username = data?.username ?? user.username;
  if (data?.password) user.password = data.password;
  return ok(null);
}

/** 仪表盘概览：由现有用户/角色数据聚合而来，应用数用固定值（应用清单已迁至前端 assets/constants/apps.ts） */
export function getDashboardStats() {
  return ok({
    userCount: users.length,
    appCount: apps.length,
    roleCount: roles.length,
  });
}
