import request, { type PageResult } from "@Passets/request";
import type { NoticeItem, NoticeListParams, NoticePayload } from "./types";

export * from "./types";

export const getNoticeList = (data: NoticeListParams) =>
  request.post<PageResult<NoticeItem>>("/system/notice/getList", data);

export const getNoticeDetail = (data: { id: number }) =>
  request.get<NoticeItem>("/system/notice/getDetail", { params: data });

export const createNotice = (data: NoticePayload) =>
  request.post("/system/notice/create", data);

export const updateNotice = (data: NoticePayload) =>
  request.post("/system/notice/update", data);

export const deleteNotices = (idList: number[]) =>
  request.post("/system/notice/delete", { idList });
