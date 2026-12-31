import { check, find, insert, page, removeRows, save } from "../db.js";

export function getList(db, input) {
  const persons = db.persons.filter(
    (person) =>
      (input.age == null || person.age === input.age) &&
      (!input.sex || person.sex === input.sex) &&
      (!input.isHealthy || person.isHealthy === input.isHealthy),
  );
  return page(persons, input, ["name", "ethnic"]);
}

export function getDetail(db, { id }) {
  return find(db.persons, id);
}

function fields({ name, age, sex, ethnic = "", isHealthy }) {
  check(
    typeof name === "string" && name.trim() && Number.isFinite(age),
    "请填写姓名和年龄",
  );
  check(
    ["1", "2"].includes(sex) && ["0", "1"].includes(isHealthy),
    "请选择性别和健康状态",
  );
  check(typeof ethnic === "string", "民族无效");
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
