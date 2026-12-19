import {
  check,
  find,
  insert,
  page,
  remove as removeRows,
  save,
  text,
} from "../db.js";
import { currentUser, hashPassword, publicUser, revoke } from "../auth.js";

export function getList(db, input) {
  const result = page(db.users, input, ["name", "username", "role"]);
  return { ...result, list: result.list.map(publicUser) };
}

export function getAllList(db) {
  return db.users.map(({ id, name }) => ({ id, name }));
}

export function getDetail(db, { id }) {
  return publicUser(find(db.users, id));
}

function profile(db, input, user) {
  const username = text(input.username ?? user?.username);
  const name = text(input.name ?? user?.name);
  check(name && username, "请填写姓名和账号");
  check(
    !db.users.some((row) => row.id !== user?.id && row.username === username),
    "账号已存在",
  );
  const avatar = input.avatar ?? user?.avatar ?? "";
  check(typeof avatar === "string", "头像地址无效");
  const passwordHash =
    user && !input.password ? user.passwordHash : hashPassword(input.password);
  return { name, username, avatar, passwordHash };
}

export function updateMyInfo(db, input, token) {
  const user = currentUser(db, token);
  Object.assign(user, profile(db, input, user));
  save(db);
  revoke(user.id);
}

export function create(db, input) {
  check(
    db.roles.some((row) => row.key === input.role),
    "请选择有效角色",
  );
  insert(db.users, { ...profile(db, input), role: input.role });
  save(db);
}

export function update(db, input) {
  const user = find(db.users, input.id);
  const role = input.role ?? user.role;
  check(
    db.roles.some((row) => row.key === role),
    "请选择有效角色",
  );
  const fields = profile(db, input, user);
  check(
    user.id !== 1 || (role === user.role && fields.username === user.username),
    "不能修改超级管理员的账号和角色",
  );
  Object.assign(user, fields, { role });
  save(db);
  if (input.password) revoke(user.id);
}

export function remove(db, { idList }) {
  db.users = removeRows(db.users, idList);
  check(!idList.includes(1), "不能删除超级管理员");
  for (const notice of db.notices)
    notice.receiverIds = notice.receiverIds.filter(
      (id) => !idList.includes(id),
    );
  db.noticeReads = db.noticeReads.filter((row) => !idList.includes(row.userId));
  save(db);
  idList.forEach(revoke);
}
