import request, { type PageParams, type PageResult } from "@Passets/request";

export interface UserItem {
  id: number;
  name: string;
  avatar: string;
  username: string;
  role: string;
}

export type UserOption = Pick<UserItem, "id" | "name">;
export type UserFilters = { name?: string; username?: string; role?: string };
export type UserListParams = UserFilters & PageParams;

// 密码只在新增或重置时提交，用户详情不会返回密码。
export type UserPayload = Omit<UserItem, "id"> & {
  id?: number;
  password?: string;
};

export const getUserList = (data: UserListParams) =>
  request.post<PageResult<UserItem>>("/system/user/getList", data);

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
