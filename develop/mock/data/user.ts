import type { UserItem, UserListParams, UserPayload } from "../../../apps/system/src/modules/user/types";
import { ok, fail, paginate, fuzzyFilter, removeByIdList, findById, nextId } from "../utils";

type UserRecord = UserItem & { password: string };

/** 用户种子数据（与登录页展示的三个示例账号保持一致） */
export const users: UserRecord[] = [
  {
    id: 1,
    name: "超级管理员",
    avatar: "",
    username: "admin",
    password: "123456",
    role: "admin",
  },
  {
    id: 2,
    name: "普通管理员",
    avatar: "",
    username: "common",
    password: "123456",
    role: "common",
  },
  {
    id: 3,
    name: "普通用户",
    avatar: "",
    username: "user",
    password: "123456",
    role: "user",
  },
];

/** 剔除 password，得到可对外返回的用户信息 */
function toPublicUser(u: UserRecord) {
  return { id: u.id, name: u.name, avatar: u.avatar, username: u.username, role: u.role };
}

export function getList(data: Partial<UserListParams> = {}) {
  const { pageNumber, pageSize, name, username, role } = data;
  const filters: Record<string, unknown> = { name, username, role };
  const filtered = fuzzyFilter(users, filters);
  const { list, total } = paginate(filtered, pageNumber, pageSize);
  return ok({ list: list.map(toPublicUser), total });
}

export function getDetail(data: { id: number }) {
  const user = findById(users, data?.id);
  if (!user) return fail("用户不存在");
  return ok(toPublicUser(user));
}

/** 供下拉选项使用（如通知接收人选择），只返回 id/name */
export function getAllList() {
  return ok(users.map((u) => ({ id: u.id, name: u.name })));
}

export function create(data: Partial<UserPayload>) {
  const user: UserRecord = {
    id: nextId(users),
    name: data?.name || "",
    avatar: data?.avatar || "",
    username: data?.username || "",
    password: data?.password || "123456",
    role: data?.role || "",
  };
  users.push(user);
  return ok(null);
}

export function update(data: Partial<UserPayload>) {
  if (!data.id) return fail("用户不存在");
  const user = findById(users, data.id);
  if (!user) return fail("用户不存在");
  user.name = data?.name ?? user.name;
  user.avatar = data?.avatar ?? user.avatar;
  user.username = data?.username ?? user.username;
  user.role = data?.role ?? user.role;
  if (data?.password) user.password = data.password;
  return ok(null);
}

export function deleteUsers(data: { idList?: number[] }) {
  removeByIdList(users, data?.idList || []);
  return ok(null);
}
