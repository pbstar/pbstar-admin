import type { Res } from "@Passets/request";
import { transact } from "./persist";
import * as mainMock from "./data/main";
import * as userMock from "./data/user";
import * as roleMock from "./data/role";
import * as permissionMock from "./data/permission";
import * as personMock from "./data/person";
import * as noticeMock from "./data/notice";

/** 各 mock 处理函数入参不同，此处分发层无法静态确定请求体形状，故 data 用 any（唯一动态边界） */
type MockHandler = (data: any, userId: number) => Res<unknown>;
/** method:url -> handler 路由表 */
const routes: Record<string, MockHandler> = {
  "post:/main/login": mainMock.login,
  "post:/main/loginByToken": mainMock.loginByToken,
  "post:/main/logout": mainMock.logout,
  "post:/main/updateMyInfo": mainMock.updateMyInfo,
  "get:/main/getDashboardStats": mainMock.getDashboardStats,

  "get:/main/notice/getUnreadCount": noticeMock.getUnreadCount,
  "get:/main/notice/getMyList": noticeMock.getMyList,
  "post:/main/notice/markRead": noticeMock.markRead,
  "post:/main/notice/markAllRead": noticeMock.markAllRead,

  "post:/system/user/getList": userMock.getList,
  "get:/system/user/getAllList": userMock.getAllList,
  "get:/system/user/getDetail": userMock.getDetail,
  "post:/system/user/create": userMock.create,
  "post:/system/user/update": userMock.update,
  "post:/system/user/delete": userMock.deleteUsers,

  "post:/system/role/getList": roleMock.getList,
  "get:/system/role/getAllList": roleMock.getAllList,
  "get:/system/role/getDetail": roleMock.getDetail,
  "post:/system/role/create": roleMock.create,
  "post:/system/role/update": roleMock.update,
  "post:/system/role/delete": roleMock.deleteRoles,

  "post:/system/permission/getList": permissionMock.getList,
  "get:/system/permission/getDetail": permissionMock.getDetail,
  "post:/system/permission/create": permissionMock.create,
  "post:/system/permission/update": permissionMock.update,
  "post:/system/permission/delete": permissionMock.deletePermissions,

  "post:/system/notice/getList": noticeMock.getList,
  "get:/system/notice/getDetail": noticeMock.getDetail,
  "post:/system/notice/create": noticeMock.create,
  "post:/system/notice/update": noticeMock.update,
  "post:/system/notice/delete": noticeMock.deleteNotices,

  "post:/example/person/getList": personMock.getList,
  "get:/example/person/getDetail": personMock.getDetail,
  "post:/example/person/create": personMock.create,
  "post:/example/person/update": personMock.update,
  "post:/example/person/delete": personMock.deletePersons,
};

export function findHandler(method: string, pathname: string) {
  const handler = routes[`${method.toLowerCase()}:${pathname}`];
  if (!handler) return;
  const write = /\/(create|update|delete|updateMyInfo|markRead|markAllRead)$/.test(pathname);
  return (data: unknown, userId: number) => transact(() => handler(data, userId), write);
}
