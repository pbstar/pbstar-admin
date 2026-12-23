import * as auth from "./auth.js";
import * as user from "./api/user.js";
import * as role from "./api/role.js";
import * as permission from "./api/permission.js";
import * as notice from "./api/notice.js";
import * as person from "./api/person.js";

export const routes = new Map();
const get = (path, handler) => routes.set("GET " + path, handler);
const post = (path, handler) => routes.set("POST " + path, handler);

post("/main/login", auth.login);
post("/main/loginByToken", auth.loginByToken);
post("/main/logout", auth.logout);
post("/main/updateMyInfo", user.updateMyInfo);
get("/main/getDashboardStats", (db) => ({
  userCount: db.users.length,
  roleCount: db.roles.length,
}));

get("/main/notice/getMyList", notice.getMyList);
get("/main/notice/getUnreadCount", notice.getUnreadCount);
post("/main/notice/markRead", notice.markRead);
post("/main/notice/markAllRead", notice.markAllRead);

post("/system/user/getList", user.getList);
post("/system/user/getPermissionList", user.getPermissionList);
get("/system/user/getAllList", user.getAllList);
get("/system/user/getDetail", user.getDetail);
post("/system/user/create", user.create);
post("/system/user/update", user.update);
post("/system/user/delete", user.remove);

post("/system/role/getList", role.getList);
get("/system/role/getAllList", role.getAllList);
get("/system/role/getDetail", role.getDetail);
post("/system/role/create", role.create);
post("/system/role/update", role.update);
post("/system/role/delete", role.remove);

post("/system/permission/getList", permission.getList);
get("/system/permission/getDetail", permission.getDetail);
post("/system/permission/create", permission.create);
post("/system/permission/update", permission.update);
post("/system/permission/delete", permission.remove);

post("/system/notice/getList", notice.getList);
get("/system/notice/getDetail", notice.getDetail);
post("/system/notice/create", notice.create);
post("/system/notice/update", notice.update);
post("/system/notice/delete", notice.remove);

post("/example/person/getList", person.getList);
get("/example/person/getDetail", person.getDetail);
post("/example/person/create", person.create);
post("/example/person/update", person.update);
post("/example/person/delete", person.remove);
