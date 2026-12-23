import request from "@Passets/request";

export interface MyNoticeItem {
  id: number;
  title: string;
  content: string;
  type: "notice" | "todo" | "warning";
  createTime: string;
  isRead: boolean;
}

export const getMyNoticeList = () =>
  request.get<MyNoticeItem[]>("/main/notice/getMyList");

/** 未读数（轮询接口，静默失败避免定时弹错） */
export const getNoticeUnreadCount = () =>
  request.get<{ count: number }>("/main/notice/getUnreadCount", {
    silent: true,
  });

export const markNoticeRead = (id: number) =>
  request.post("/main/notice/markRead", { id });

export const markAllNoticeRead = () => request.post("/main/notice/markAllRead");
