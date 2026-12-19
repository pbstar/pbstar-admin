import request, { type PageParams, type PageResult } from "@Passets/request";

export interface RoleItem {
  id: number;
  name: string;
  key: string;
  permissions: string; // 逗号分隔的权限键，all 表示全部权限
}

export type RoleOption = { id: number; name: string; role_key: string };
export type RoleFilters = { name?: string; key?: string };
export type RoleListParams = RoleFilters & PageParams;
export type RolePayload = Omit<RoleItem, "id"> & { id?: number };

export const getRoleList = (data: RoleListParams) =>
  request.post<PageResult<RoleItem>>("/system/role/getList", data);

export const getAllRoles = () =>
  request.get<RoleOption[]>("/system/role/getAllList");

export const getRoleDetail = (data: { id: number }) =>
  request.get<RoleItem>("/system/role/getDetail", { params: data });

export const createRole = (data: RolePayload) =>
  request.post("/system/role/create", data);

export const updateRole = (data: RolePayload) =>
  request.post("/system/role/update", data);

export const deleteRoles = (idList: number[]) =>
  request.post("/system/role/delete", { idList });
