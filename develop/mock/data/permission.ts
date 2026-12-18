import { roles } from "./role";
import type { PermissionItem, PermissionListParams, PermissionPayload } from "../../../apps/system/src/api/permission";
import {
  ok,
  fail,
  fuzzyFilter,
  removeByIdList,
  findById,
  nextId,
} from "../utils";

// ID 与顺序保持稳定，已有的角色授权和本地快照依赖这些记录。
const group = (id: number, appKey: string, name: string): PermissionItem =>
  ({ id, appKey, type: "group", groupId: 0, key: "", name, remark: "" });
const menu = (id: number, appKey: string, groupId: number, key: string, name: string): PermissionItem =>
  ({ id, appKey, type: "menu", groupId, key, name, remark: "" });
const button = (id: number, appKey: string, groupId: number, key: string, name: string): PermissionItem =>
  ({ id, appKey, type: "button", groupId, key, name, remark: "" });

export const permissions: PermissionItem[] = [
  group(1, "system", "用户管理"),
  group(2, "system", "角色管理"),
  group(3, "system", "权限管理"),
  menu(6, "system", 1, "system_user", "用户管理"),
  button(7, "system", 1, "user_add", "新增"),
  button(8, "system", 1, "user_edit", "编辑"),
  button(9, "system", 1, "user_view", "查看"),
  button(10, "system", 1, "user_delete", "删除"),
  menu(11, "system", 2, "system_role", "角色管理"),
  button(12, "system", 2, "role_add", "新增"),
  button(13, "system", 2, "role_edit", "编辑"),
  button(14, "system", 2, "role_delete", "删除"),
  menu(15, "system", 3, "system_permission", "权限管理"),
  group(28, "system", "通知管理"),
  menu(29, "system", 28, "system_notice", "通知管理"),
  button(30, "system", 28, "notice_add", "新增"),
  button(31, "system", 28, "notice_edit", "编辑"),
  button(32, "system", 28, "notice_view", "查看"),
  button(33, "system", 28, "notice_delete", "删除"),
  group(18, "example", "用户列表"),
  group(19, "example", "图表"),
  group(20, "example", "Markdown编辑器"),
  group(21, "example", "富文本编辑器"),
  group(22, "example", "数据大屏"),
  menu(23, "example", 18, "example_list", "用户列表"),
  menu(24, "example", 19, "example_echarts", "图表"),
  menu(25, "example", 20, "example_editorMd", "Markdown编辑器"),
  menu(26, "example", 21, "example_editorRt", "富文本编辑器"),
  menu(27, "example", 22, "example_bigScreen", "数据大屏"),
  group(34, "out-app", "外部应用"),
  menu(35, "out-app", 34, "out-app_list", "列表"),
  menu(36, "example", 18, "example_list_detail", "用户详情"),
];

export function getList(data: PermissionListParams = {}) {
  const { appKey, type, groupId, name, remark } = data;
  let filtered = permissions;
  if (appKey !== undefined && appKey !== "") {
    filtered = filtered.filter((item) => item.appKey === appKey);
  }
  if (type !== undefined && type !== "") {
    filtered = filtered.filter((item) => item.type === type);
  }
  if (groupId !== undefined) {
    filtered = filtered.filter((item) => item.groupId === groupId);
  }
  const filters: Record<string, unknown> = { name, remark };
  filtered = fuzzyFilter(filtered, filters);
  return ok(filtered);
}

export function getDetail(data: { id: number }) {
  const permission = findById(permissions, data?.id);
  if (!permission) return fail("权限不存在");
  return ok(permission);
}

function inUse(key: string) {
  return key && roles.some(role => role.permissions.split(",").includes(key));
}

export function validatePermission(item: PermissionItem, records: PermissionItem[]) {
  if (!item.appKey || !item.name.trim()) return "请选择应用并填写名称";
  if (item.type === "group") return;
  if (!item.key.trim() || item.key === "all" || /[,\s]/.test(item.key)) return "权限 Key 无效";
  if (records.some(other => other.id !== item.id && other.key === item.key)) return "权限 Key 重复";
  const parent = records.find(other => other.id === item.groupId);
  if (parent?.type !== "group" || parent.appKey !== item.appKey) return "请选择本应用下的有效分组";
}

export function create(data: PermissionPayload) {
  const permission: PermissionItem = {
    id: nextId(permissions),
    appKey: data?.appKey || "",
    type: data?.type || "menu",
    groupId: data?.type === "group" ? 0 : (data?.groupId ?? 0),
    key: data?.type === "group" ? "" : data?.key || "",
    name: data?.name || "",
    remark: data?.remark || "",
  };
  const error = validatePermission(permission, permissions);
  if (error) return fail(error);
  permissions.push(permission);
  return ok(null);
}

export function update(data: PermissionPayload) {
  if (!data.id) return fail("权限不存在");
  const permission = findById(permissions, data.id);
  if (!permission) return fail("权限不存在");
  const next = { ...permission, name: data.name ?? permission.name, remark: data.remark ?? permission.remark };
  if (permission.type !== "group") {
    next.groupId = data.groupId ?? permission.groupId;
    next.key = data.key ?? permission.key;
    if (next.key !== permission.key && inUse(permission.key)) return fail("已有角色使用该权限，无法修改 Key");
  }
  const error = validatePermission(next, permissions);
  if (error) return fail(error);
  Object.assign(permission, next);
  return ok(null);
}

export function deletePermissions(data: { idList?: number[] }) {
  const ids = data.idList ?? [];
  if (permissions.some(item => ids.includes(item.id) && inUse(item.key))) return fail("已有角色使用该权限");
  if (permissions.some(item => ids.includes(item.groupId) && !ids.includes(item.id))) return fail("请先删除分组下的权限");
  removeByIdList(permissions, ids);
  return ok(null);
}
