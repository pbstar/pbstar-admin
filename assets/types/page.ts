// URL 解析后数字变成字符串，重复参数可能有多个值。
export type PageQuery = Record<
  string,
  string | null | (string | null)[] | undefined
>;

export interface PageParams {
  pageNumber: number;
  pageSize: number;
}

export interface PageResult<T> {
  list: T[];
  total: number;
}
