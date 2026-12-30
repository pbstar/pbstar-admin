import request from "@Passets/request";

export interface PermissionItem {
  id: number;
  appKey: string;
  type: "group" | "menu" | "button";
  groupId: number;
  key: string;
  name: string;
  remark: string;
}

export interface PermissionListParams {
  appKey?: string;
  type?: PermissionItem["type"] | "";
  groupId?: number;
  name?: string;
  remark?: string;
}

export type PermissionPayload = Omit<PermissionItem, "id" | "groupId"> & {
  id?: number;
  groupId?: number;
};

export const getPermissionList = (data?: PermissionListParams) =>
  request.post<PermissionItem[]>("/system/permission/getList", data);

export const getPermissionDetail = (id: number) =>
  request.get<PermissionItem>("/system/permission/getDetail", {
    params: { id },
  });

export const createPermission = (data: PermissionPayload) =>
  request.post("/system/permission/create", data);

export const updatePermission = (data: PermissionPayload) =>
  request.post("/system/permission/update", data);

export const deletePermissions = (idList: number[]) =>
  request.post("/system/permission/delete", { idList });
