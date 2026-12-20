import {
  check,
  find,
  insert,
  page,
  remove as removeRows,
  save,
  text,
} from "../db.js";

export function getList(db, input) {
  return page(db.roles, input, ["name", "key"]);
}

export function getAllList(db) {
  return db.roles.map(({ id, name, key }) => ({ id, name, role_key: key }));
}

export function getDetail(db, { id }) {
  return find(db.roles, id);
}

function fields(db, input, role) {
  const name = text(input.name ?? role?.name);
  const key = text(input.key ?? role?.key);
  const permissions = input.permissions ?? role?.permissions ?? "";
  check(
    name &&
      key &&
      !db.roles.some((row) => row.id !== role?.id && row.key === key),
    "角色名称或标识为空，或标识重复",
  );
  if (role?.id === 1) {
    check(
      key === role.key && permissions === "all",
      "不能修改超级管理员的权限或标识",
    );
  } else {
    const keys = new Set(db.permissions.map((row) => row.key));
    check(
      typeof permissions === "string" &&
        permissions.split(",").every((value) => !value || keys.has(value)),
      "权限无效",
    );
  }
  return { name, key, permissions };
}

export function create(db, input) {
  insert(db.roles, fields(db, input));
  save(db);
}

export function update(db, input) {
  const role = find(db.roles, input.id);
  const next = fields(db, input, role);
  check(
    role.key === next.key || !db.users.some((row) => row.role === role.key),
    "已有用户使用该角色，无法修改标识",
  );
  Object.assign(role, next);
  save(db);
}

export function remove(db, { idList }) {
  db.roles = removeRows(db.roles, idList);
  const keys = new Set(db.roles.map((role) => role.key));
  check(
    db.users.every((user) => keys.has(user.role)),
    "已有用户使用该角色",
  );
  save(db);
}
