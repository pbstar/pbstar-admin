import { ElMessage } from "element-plus";
import { handleUnauthorized, readSession } from "./session";

export interface ApiResponse<T> {
  code: number;
  msg: string;
  data: T;
}

interface GetOptions {
  params?: Record<string, string | number | boolean | null | undefined>;
  silent?: boolean;
}

function errorMessage(status: number, timedOut: boolean) {
  if (timedOut) return "请求超时！请稍后重试";
  if (status === 403) return "无权限访问该资源";
  if (status === 404) return "请求的资源不存在";
  if (status >= 500) return "服务器异常，请稍后重试";
  return "请求失败！请稍后重试";
}

async function send<T>(
  path: string,
  init: RequestInit,
  silent = false,
): Promise<ApiResponse<T>> {
  const session = readSession();
  const headers = new Headers();
  if (session) headers.set("token", session.token);
  if (init.body) headers.set("Content-Type", "application/json");
  const signal = AbortSignal.timeout(6000);
  let status = 0;
  try {
    const response = await fetch(`/api${path}`, { ...init, headers, signal });
    status = response.status;
    if (!response.ok) throw new Error(`HTTP ${status}`);
    return await response.json();
  } catch (error) {
    if (status === 401) handleUnauthorized(session);
    else if (!silent) ElMessage.error(errorMessage(status, signal.aborted));
    throw error;
  }
}

export default {
  get<T>(path: string, { params, silent }: GetOptions = {}) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params ?? {})) {
      if (value != null) query.set(key, String(value));
    }
    return send<T>(query.size ? `${path}?${query}` : path, {}, silent);
  },
  post<T = unknown>(path: string, data?: unknown) {
    return send<T>(path, { method: "POST", body: JSON.stringify(data) });
  },
};
