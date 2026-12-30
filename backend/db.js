import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";

const file = new URL("./db.json", import.meta.url);
const temp = new URL("./db.json.tmp", import.meta.url);

export function readDb() {
  return JSON.parse(readFileSync(file, "utf8"));
}

// 单进程内从读取到写入保持同步。校验失败时丢弃本次请求的数据，写完后才替换原文件。
export function save(db) {
  writeFileSync(temp, JSON.stringify(db, null, 2) + "\n", { mode: 0o600 });
  renameSync(temp, file);
}

if (!existsSync(file))
  save(
    JSON.parse(readFileSync(new URL("./seed.json", import.meta.url), "utf8")),
  );

export class ApiError extends Error {
  constructor(message, code = 400) {
    super(message);
    this.code = code;
  }
}

export function check(condition, message, code) {
  if (!condition) throw new ApiError(message, code);
}

export function text(value) {
  check(typeof value === "string", "请填写有效文本");
  return value.trim();
}

export function find(rows, id) {
  const row = rows.find((item) => item.id === id);
  check(row, "记录不存在");
  return row;
}

export function insert(rows, fields) {
  const records = Array.isArray(fields) ? fields : [fields];
  let id = rows.reduce((max, row) => Math.max(max, row.id), 0);
  for (const record of records) rows.push({ id: ++id, ...record });
}

export function removeRows(rows, ids) {
  check(
    Array.isArray(ids) && ids.length && ids.every(Number.isSafeInteger),
    "请选择要删除的记录",
  );
  return rows.filter((row) => !ids.includes(row.id));
}

export function filter(rows, query, keys) {
  const filters = keys
    .filter((key) => query[key] != null && query[key] !== "")
    .map((key) => [key, String(query[key]).toLowerCase()]);
  if (!filters.length) return rows;
  return rows.filter((row) =>
    filters.every(([key, value]) =>
      String(row[key]).toLowerCase().includes(value),
    ),
  );
}

export function page(rows, query, keys) {
  const { pageNumber = 1, pageSize = 10 } = query;
  check(
    Number.isSafeInteger(pageNumber) &&
      pageNumber > 0 &&
      Number.isSafeInteger(pageSize) &&
      pageSize > 0,
    "分页参数无效",
  );
  const matches = filter(rows, query, keys);
  const start = (pageNumber - 1) * pageSize;
  return {
    list: matches.slice(start, start + pageSize),
    total: matches.length,
  };
}
