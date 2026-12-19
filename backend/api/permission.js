import {
  check,
  filter,
  find,
  insert,
  remove as removeRows,
  save,
  text,
} from "../db.js";

export function getList(db, input) {
  const rows = db.permissions.filter(
    (row) =>
      (!input.appKey || row.appKey === input.appKey) &&
      (!input.type || row.type === input.type) &&
      (input.groupId == null || row.groupId === input.groupId),
  );
  return filter(rows, input, ["name", "remark"]);
}

export function getDetail(db, { id }) {
  return find(db.permissions, id);
}

function assigned(db, key) {
  return (
    key && db.roles.some((role) => role.permissions.split(",").includes(key))
  );
}

function fields(db, input, item) {
  const appKey = item ? item.appKey : text(input.appKey);
  const type = item ? item.type : input.type;
  const name = text(input.name ?? item?.name);
  const remark = text(input.remark ?? item?.remark ?? "");
  check(
    appKey && name && ["group", "menu", "button"].includes(type),
    "请选择应用、权限类型并填写名称",
  );
  if (type === "group")
    return { appKey, type, name, remark, key: "", groupId: 0 };

  const key = text(input.key ?? item?.key);
  const groupId = input.groupId ?? item?.groupId;
  check(key && key !== "all" && !/[,\s]/.test(key), "权限 Key 无效");
  check(
    !db.permissions.some((row) => row.id !== item?.id && row.key === key),
    "权限 Key 重复",
  );
  check(
    !item || item.key === key || !assigned(db, item.key),
    "已有角色使用该权限，无法修改 Key",
  );
  const group = find(db.permissions, groupId);
  check(
    group.type === "group" && group.appKey === appKey,
    "请选择本应用下的有效分组",
  );
  return { appKey, type, name, remark, key, groupId };
}

export function create(db, input) {
  insert(db.permissions, fields(db, input));
  save(db);
}

export function update(db, input) {
  const item = find(db.permissions, input.id);
  Object.assign(item, fields(db, input, item));
  save(db);
}

export function remove(db, { idList }) {
  const remaining = removeRows(db.permissions, idList);
  check(
    !db.permissions.some(
      (row) => idList.includes(row.id) && assigned(db, row.key),
    ),
    "已有角色使用该权限",
  );
  check(
    !remaining.some((row) => idList.includes(row.groupId)),
    "请先删除分组下的权限",
  );
  db.permissions = remaining;
  save(db);
}
