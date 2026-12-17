import request, { type PageResult } from "@Passets/request";
import type { RoleItem, RoleOption, RoleListParams, RolePayload } from "./types";

export * from "./types";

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
