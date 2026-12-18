import request from "@Passets/request";

export interface MyNoticeItem {
  id: number;
  title: string;
  content: string;
  type: "notice" | "todo" | "warning";
  createTime: string;
  isRead: boolean;
}

/** 当前用户通知列表（最近 N 条，倒序） */
export const getMyNoticeList = (data: { limit?: number } = {}) =>
  request.get<MyNoticeItem[]>("/main/notice/getMyList", { params: data });

/** 未读数（轮询接口，静默失败避免定时弹错） */
export const getNoticeUnreadCount = () =>
  request.get<{ count: number }>("/main/notice/getUnreadCount", {
    silent: true,
  });

export const markNoticeRead = (data: { id: number }) =>
  request.post("/main/notice/markRead", data);

export const markAllNoticeRead = () => request.post("/main/notice/markAllRead");
