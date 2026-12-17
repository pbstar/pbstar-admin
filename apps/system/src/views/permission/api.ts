import request from "@Passets/request";
import type { PermissionItem, PermissionListParams, PermissionPayload } from "./types";

export * from "./types";

export const getPermissionList = (data?: PermissionListParams) =>
  request.post<PermissionItem[]>("/system/permission/getList", data);

export const getPermissionDetail = (data: { id: number }) =>
  request.get<PermissionItem>("/system/permission/getDetail", { params: data });

export const createPermission = (data: PermissionPayload) =>
  request.post("/system/permission/create", data);

export const updatePermission = (data: PermissionPayload) =>
  request.post("/system/permission/update", data);

export const deletePermissions = (idList: number[]) =>
  request.post("/system/permission/delete", { idList });
