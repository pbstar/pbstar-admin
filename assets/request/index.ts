import axios, { type AxiosRequestConfig } from "axios";
import { ElMessage } from "element-plus";
import { service } from "./client";

export interface ApiResponse<T> {
  code: number;
  msg: string;
  data: T;
}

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

async function send<T>(config: AxiosRequestConfig, silent = false) {
  const response = await service<ApiResponse<T>>(config).catch((error) => {
    if (!silent && error.response?.status !== 401)
      ElMessage.error(errorMessage(error));
    throw error;
  });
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
