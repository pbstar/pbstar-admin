import { users } from "./user";
import type { RoleItem, RoleListParams, RolePayload } from "../../../apps/system/src/api/role";
import { ok, fail, paginate, fuzzyFilter, removeByIdList, findById, nextId } from "../utils";

/** 角色种子数据（key 与用户模块的 role 字段一一对应） */
export const roles: RoleItem[] = [
  {
    id: 1,
    name: "超级管理员",
    key: "admin",
    permissions: "all",
  },
  {
    id: 2,
    name: "普通管理员",
    key: "common",
    permissions:
      "system_user,user_add,user_edit,user_view,system_role,example_list,example_list_detail,example_echarts,example_editorMd,system_notice,notice_add,notice_edit,notice_view,notice_delete",
  },
  {
    id: 3,
    name: "普通用户",
    key: "user",
    permissions: "system_user,user_view,example_list,example_list_detail",
  },
];

export function getList(data: Partial<RoleListParams> = {}) {
  const { pageNumber, pageSize, name, key } = data;
  const filters: Record<string, unknown> = { name, key };
  const filtered = fuzzyFilter(roles, filters);
  return ok(paginate(filtered, pageNumber, pageSize));
}

/** 供下拉选项使用，字段名为 role_key（与真实接口的既有不一致保持一致，不做"修正"） */
export function getAllList() {
  return ok(roles.map((r) => ({ id: r.id, name: r.name, role_key: r.key })));
}

export function getDetail(data: { id: number }) {
  const role = findById(roles, data?.id);
  if (!role) return fail("角色不存在");
  return ok(role);
}

function inUse(key: string) {
  return users.some(user => user.role === key);
}

export function create(data: Partial<RolePayload>) {
  if (!data.key?.trim() || roles.some(role => role.key === data.key?.trim())) return fail("角色 Key 为空或重复");
  const role: RoleItem = {
    id: nextId(roles),
    name: data?.name || "",
    key: data.key.trim(),
    permissions: data?.permissions || "",
  };
  roles.push(role);
  return ok(null);
}

export function update(data: Partial<RolePayload>) {
  if (!data.id) return fail("角色不存在");
  const role = findById(roles, data.id);
  if (!role) return fail("角色不存在");
  const key = data.key?.trim() ?? role.key;
  if (key !== role.key && inUse(role.key)) return fail("已有用户使用该角色，无法修改 Key");
  if (!key || roles.some(item => item.id !== role.id && item.key === key)) return fail("角色 Key 为空或重复");
  role.name = data?.name ?? role.name;
  role.key = key;
  role.permissions = data?.permissions ?? role.permissions;
  return ok(null);
}

export function deleteRoles(data: { idList?: number[] }) {
  if (roles.some(role => data.idList?.includes(role.id) && inUse(role.key))) return fail("已有用户使用该角色");
  removeByIdList(roles, data?.idList || []);
  return ok(null);
}
