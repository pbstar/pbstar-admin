import { ref, shallowRef, toRaw, watch, type Ref } from "vue";
import type { ApiResponse } from "@Passets/request";
import type { PageParams, PageResult } from "@Passets/types/page";
import { useTableRequest } from "./useTableRequest";

function usePageParams<F extends object>(filters: Ref<F>) {
  const pageNumber = ref(1);
  const pageSize = ref(10);
  // 翻页和重试沿用上次提交的条件，输入框中的修改仅在搜索时生效。
  const initial = structuredClone(toRaw(filters.value));
  const submitted = shallowRef(initial);

  function search() {
    pageNumber.value = 1;
    submitted.value = structuredClone(toRaw(filters.value));
  }

  function reset() {
    filters.value = structuredClone(initial);
    search();
  }

  return { pageNumber, pageSize, submitted, search, reset };
}

export function useTablePagination<T, F extends object>(
  query: (params: F & PageParams) => Promise<ApiResponse<PageResult<T>>>,
  filters: Ref<F>,
) {
  const { submitted, ...params } = usePageParams(filters);
  const { pageNumber, pageSize } = params;
  const { data: page, ...state } = useTableRequest<PageResult<T>>(
    () =>
      query({
        ...submitted.value,
        pageNumber: pageNumber.value,
        pageSize: pageSize.value,
      }),
    { list: [], total: 0 },
  );
  watch([submitted, pageNumber, pageSize], state.reload, { immediate: true });

  function reloadAfterDelete() {
    if (page.value.list.length === 1 && pageNumber.value > 1)
      pageNumber.value--;
    else state.reload();
  }

  return { page, ...params, ...state, reloadAfterDelete };
}
