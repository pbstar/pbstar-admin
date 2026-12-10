import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { users } from "./data/user";
import { roles } from "./data/role";
import { permissions } from "./data/permission";
import { persons } from "./data/person";
import { notices, noticeReads } from "./data/notice";

type MockData = {
  users: typeof users;
  roles: typeof roles;
  permissions: typeof permissions;
  persons: typeof persons;
  notices: typeof notices;
  noticeReads: typeof noticeReads;
};

/** 用目标数组原地替换内存数组，保持引用一致（其它模块按引用读取同一份数据） */
function replace<T>(target: T[], source?: T[]) {
  if (!Array.isArray(source)) return;
  target.splice(0, target.length, ...source);
}

/** 从 localStorage 恢复数据到内存数组；字段缺失/非数组则保持现状（初始即种子数据） */
function restore(data: Partial<MockData>) {
  replace(users, data.users);
  replace(roles, data.roles);
  replace(permissions, data.permissions);
  replace(persons, data.persons);
  replace(notices, data.notices);
  replace(noticeReads, data.noticeReads);
}

const state = { users, roles, permissions, persons, notices, noticeReads };
const file = resolve(process.env.PBSTAR_MOCK_FILE || "develop/.mock-data.json");
let loaded = false;

export function transact<T>(operation: () => T, write: boolean): T {
  if (!loaded) {
    if (existsSync(file)) restore(JSON.parse(readFileSync(file, "utf8")));
    loaded = true;
  }
  if (!write) return operation();
  const before = structuredClone(state);
  try {
    const result = operation();
    writeFileSync(file + ".tmp", JSON.stringify(state), { mode: 0o600 });
    renameSync(file + ".tmp", file);
    return result;
  } catch (error) {
    restore(before);
    throw error;
  }
}
