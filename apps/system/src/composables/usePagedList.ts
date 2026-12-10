import { onBeforeMount, onBeforeUnmount, ref, shallowRef } from "vue";
import { ElMessage } from "element-plus";
import type { PageResult, Res } from "@Passets/request";

type Page = { pageNumber: number; pageSize: number };

export function usePagedList<T>(fetchPage: (page: Page) => Promise<Res<PageResult<T>>>) {
  const tableData = shallowRef<T[]>([]);
  const pagination = ref({ pageNumber: 1, pageSize: 10, total: 0 });
  const loading = ref(false);
  let sequence = 0;

  async function initTable() {
    const id = ++sequence;
    loading.value = true;
    try {
      const { pageNumber, pageSize } = pagination.value;
      const res = await fetchPage({ pageNumber, pageSize });
      if (id !== sequence) return;
      if (res.code === 200) {
        tableData.value = res.data.list;
        pagination.value.total = res.data.total;
      } else {
        tableData.value = [];
        ElMessage.error(res.msg || "查询失败");
      }
    } catch {
      // 网络错误已由共享请求层提示，清除当前页上属于旧查询的数据。
      if (id === sequence) tableData.value = [];
    } finally {
      if (id === sequence) loading.value = false;
    }
  }

  const tablePaginationChange = (page: Page) => {
    Object.assign(pagination.value, page);
    return initTable();
  };
  const toSearch = () => tablePaginationChange({ pageNumber: 1, pageSize: pagination.value.pageSize });
  onBeforeMount(initTable);
  onBeforeUnmount(() => { sequence++; });
  return { tableData, pagination, loading, initTable, tablePaginationChange, toSearch };
}
