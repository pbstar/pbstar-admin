import request from "@Passets/request";

export interface UserInfo {
  id: number;
  name: string;
  avatar: string;
  username: string;
  role: string;
  permissions: string;
}

export type LoginResult = UserInfo & { token: string };

export interface DashboardStats {
  userCount: number;
  appCount: number;
  roleCount: number;
}

export interface UpdateMyInfoPayload {
  name?: string;
  avatar?: string;
  username?: string;
  password?: string;
}

export const login = (data: { username: string; password: string }) =>
  request.post<LoginResult>("/main/login", data);

export const loginByToken = () =>
  request.post<LoginResult>("/main/loginByToken");

export const logout = () => request.post("/main/logout");

export const getDashboardStats = () =>
  request.get<DashboardStats>("/main/getDashboardStats");

export const updateMyInfo = (data: UpdateMyInfoPayload) =>
  request.post("/main/updateMyInfo", data);
