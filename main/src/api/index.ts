import request from "@Passets/request";
import type { LoginResult, DashboardStats, UpdateMyInfoPayload } from "./index.types";

export * from "./index.types";

export const login = (data: { username: string; password: string }) =>
  request.post<LoginResult>("/main/login", data);

export const loginByToken = () =>
  request.post<LoginResult>("/main/loginByToken");

export const logout = () => request.post("/main/logout");

export const getDashboardStats = () =>
  request.get<DashboardStats>("/main/getDashboardStats");

export const updateMyInfo = (data: UpdateMyInfoPayload) =>
  request.post("/main/updateMyInfo", data);
