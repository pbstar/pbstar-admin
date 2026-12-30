import { ref, shallowRef } from "vue";
import type { ApiResponse } from "../request";

export function useListRequest<T>(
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
    error.value = res?.code === 200 ? "" : res?.msg || "查询失败";
    data.value = res?.code === 200 ? res.data : empty;
  }

  return { data, loading, error, reload };
}
