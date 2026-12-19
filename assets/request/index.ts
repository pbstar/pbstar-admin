import { sessionToken, sessionVersion, isCurrentSession } from "./session";
import axios from "axios";
import type { AxiosRequestConfig } from "axios";
import { ElMessage } from "element-plus";

export interface Res<T = unknown> {
  code: number;
  msg: string;
  data: T;
}

export interface PageParams {
  pageNumber: number;
  pageSize: number;
}

export interface PageResult<T> {
  list: T[];
  total: number;
}

type Expire = (version: string) => void;
let unauthorizedHandler: Expire | undefined;
export function setUnauthorizedHandler(handler: Expire) {
  unauthorizedHandler = handler;
}

const service = axios.create({
  baseURL: "/api",
  timeout: 6000,
  allowAbsoluteUrls: false,
});

function errorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    if (error.code === "ECONNABORTED") return "请求超时！请稍后重试";
    const status = error.response?.status;
    if (status === 403) return "无权限访问该资源";
    if (status === 404) return "请求的资源不存在";
    if (status && status >= 500) return "服务器异常，请稍后重试";
  }
  return "请求失败！请稍后重试";
}

async function send<T>(
  config: AxiosRequestConfig,
  silent = false,
): Promise<Res<T>> {
  // 只允许发出请求时的会话处理失效，避免旧账号的迟到响应登出新账号。
  const token = sessionToken();
  const version = sessionVersion();
  const expire = () => {
    if (token && isCurrentSession(token, version))
      unauthorizedHandler?.(version);
  };
  const response = await service<Res<T>>({
    ...config,
    headers: { token },
  }).catch((error) => {
    if (error.response?.status === 401) expire();
    else if (!silent) ElMessage.error(errorMessage(error));
    throw error;
  });
  if (response.data.code === 401) {
    expire();
    throw Error("登录已失效");
  }
  return response.data;
}

export default {
  get<T>(
    url: string,
    { params, silent }: { params?: unknown; silent?: boolean } = {},
  ) {
    return send<T>({ method: "get", url, params }, silent);
  },
  post<T = unknown>(url: string, data?: unknown) {
    return send<T>({ method: "post", url, data });
  },
};
