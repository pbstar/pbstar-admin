import request from "@Passets/request";
import type { PageParams, PageResult } from "@Passets/types/page";

export interface NoticeItem {
  id: number;
  title: string;
  content: string;
  type: "notice" | "todo" | "warning";
  receiverIds: number[];
  createTime: string;
}

export type NoticeFilters = { title?: string };
export type NoticePayload = Omit<NoticeItem, "id" | "createTime"> & {
  id?: number;
};

export const getNoticeList = (data: NoticeFilters & PageParams) =>
  request.post<PageResult<NoticeItem>>("/system/notice/getList", data);

export const getNoticeDetail = (data: { id: number }) =>
  request.get<NoticeItem>("/system/notice/getDetail", { params: data });

export const createNotice = (data: NoticePayload) =>
  request.post("/system/notice/create", data);

export const updateNotice = (data: NoticePayload) =>
  request.post("/system/notice/update", data);

export const deleteNotices = (idList: number[]) =>
  request.post("/system/notice/delete", { idList });
