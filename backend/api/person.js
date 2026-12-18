import { check, find, insert, page, remove as removeRows, save } from "../db.js";

export function getList(db, input) {
  return page(db.persons, input, ["name", "age", "sex", "ethnic", "isHealthy"]);
}

export function getDetail(db, { id }) {
  return find(db.persons, id);
}

function fields({ name, age, sex, ethnic = "", isHealthy = "" }) {
  check(typeof name === "string" && name.trim() && Number.isFinite(age) && ["1", "2"].includes(sex), "请填写姓名、年龄和性别");
  check(typeof ethnic === "string" && typeof isHealthy === "string", "民族或健康状态无效");
  return { name, age, sex, ethnic, isHealthy };
}

export function create(db, input) {
  insert(db.persons, fields(input));
  save(db);
}

export function update(db, input) {
  const person = find(db.persons, input.id);
  Object.assign(person, fields({ ...person, ...input }));
  save(db);
}

export function remove(db, { idList }) {
  db.persons = removeRows(db.persons, idList);
  save(db);
}
