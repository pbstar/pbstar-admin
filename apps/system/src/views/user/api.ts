import request, { type PageResult } from "@Passets/request";
import type { UserItem, UserListParams, UserOption, UserPayload } from "./types";

export * from "./types";

export const getUserList = (data: UserListParams) =>
  request.post<PageResult<UserItem>>("/system/user/getList", data);

/** 全部用户下拉数据（只含 id/name，供选择接收人等场景） */
export const getAllUsers = () =>
  request.get<UserOption[]>("/system/user/getAllList");

export const getUserDetail = (data: { id: number }) =>
  request.get<UserItem>("/system/user/getDetail", { params: data });

export const createUser = (data: UserPayload) =>
  request.post("/system/user/create", data);

export const updateUser = (data: UserPayload) =>
  request.post("/system/user/update", data);

export const deleteUsers = (idList: number[]) =>
  request.post("/system/user/delete", { idList });
