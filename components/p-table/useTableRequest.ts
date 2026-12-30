import { ref, shallowRef } from "vue";
import type { ApiResponse } from "@Passets/request";

export function useTableRequest<T>(
  query: () => Promise<ApiResponse<T>> | undefined,
  empty: T,
) {
  const data = shallowRef<T>(empty);
  const loading = ref(false);
  const error = ref("");
  let version = 0;

  async function reload() {
    // 清空查询条件也要让在途请求失效，避免旧结果重新出现。
    const id = ++version;
    const request = query();
    loading.value = !!request;
    if (!request) {
      error.value = "";
      data.value = empty;
      return;
    }
    const res = await request.catch(() => null);
    if (id !== version) return;
    loading.value = false;
    const success = res?.code === 200;
    error.value = success ? "" : res?.msg || "查询失败";
    data.value = success ? res.data : empty;
  }

  return { data, loading, error, reload };
}
