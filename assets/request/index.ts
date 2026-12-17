import { sessionToken, sessionVersion, isCurrentSession } from "./session";
import axios from "axios";
import type { AxiosRequestConfig } from "axios";
import { ElMessage } from "element-plus";
import { BUS_EVENTS } from "../stores/shared";

declare module "axios" {
  export interface AxiosRequestConfig {
    /** 静默请求：失败时不弹 ElMessage（轮询类接口用，避免定时请求反复骚扰用户） */
    silent?: boolean;
    sessionVersion?: string;
  }
}

/** 后端统一响应结构 */
export interface Res<T = unknown> {
  code: number;
  msg: string;
  data: T;
}

/** 分页响应结构 */
export interface PageResult<T> {
  list: T[];
  total: number;
}

/** 请求参数（url 必填，data/config 可选） */
export interface RequestParams {
  url: string;
  data?: unknown;
  config?: AxiosRequestConfig;
}

type Expire = (version: string) => void;
let unauthorizedHandler: Expire | undefined;
export function setUnauthorizedHandler(handler: Expire) {
  unauthorizedHandler = handler;
}

function handleUnauthorized(config: AxiosRequestConfig) {
  const version = config.sessionVersion;
  const token = config.headers?.token;
  if (version === undefined || !token || !isCurrentSession(token, version)) return;
  if (unauthorizedHandler) unauthorizedHandler(version);
  else window.$wujie?.bus.$emit(BUS_EVENTS.UNAUTHORIZED, version);
}

// 独立axios实例，避免请求策略（超时/拦截器）相互干扰
const service = axios.create({ timeout: 6000 });

service.interceptors.request.use((config) => {
  const token = sessionToken();
  config.sessionVersion = sessionVersion();
  if (token) {
    config.headers.set("token", token);
  }
  return config;
});

service.interceptors.response.use(
  (response) => {
    if (response.data?.code === 401) {
      handleUnauthorized(response.config);
      return Promise.reject(new Error("unauthorized"));
    }
    return response;
  },
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      handleUnauthorized(error.config);
      return Promise.reject(error);
    }
    // 静默请求（如轮询）失败不弹提示，交由调用方自行兜底
    if (error.config?.silent) {
      return Promise.reject(error);
    }
    if (error.code === "ECONNABORTED" && error.message.includes("timeout")) {
      ElMessage.error("请求超时！请稍后重试");
    } else if (status === 403) {
      ElMessage.error("无权限访问该资源");
    } else if (status === 404) {
      ElMessage.error("请求的资源不存在");
    } else if (status && status >= 500) {
      ElMessage.error("服务器异常，请稍后重试");
    } else {
      ElMessage.error("请求失败！请稍后重试");
    }

    return Promise.reject(error);
  },
);

const request = async <T = unknown>(config: AxiosRequestConfig): Promise<Res<T>> => {
  const baseURL = config.url?.startsWith("http") ? "" : "/api";

  const response = await service({
    baseURL,
    ...config,
  });
  return response.data as Res<T>;
};

const get = <T = unknown>({ url, data, config = {} }: RequestParams): Promise<Res<T>> => {
  return request<T>({
    method: "get",
    url,
    params: data,
    ...config,
  });
};

const post = <T = unknown>({ url, data, config = {} }: RequestParams): Promise<Res<T>> => {
  return request<T>({
    method: "post",
    url,
    data,
    ...config,
  });
};

export default { get, post };
