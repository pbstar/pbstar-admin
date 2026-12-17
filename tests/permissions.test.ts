import assert from "node:assert/strict";
import { test } from "node:test";
import { filterMenuTree } from "../assets/utils/permission";
import { menuPages } from "../develop/cli/menus";
import { addMissing, missingPages } from "../develop/cli/permissions";
import { permissions, deletePermissions } from "../develop/mock/data/permission";
import { update, deleteRoles } from "../develop/mock/data/role";

const page = { appKey: "external", name: "列表", key: "external_list", url: "/list" };

test("可访问页面必须有独立的路径和权限键，无键分组只展示可访问子项", () => {
  const invalid = { name: "无权限键", url: "/invalid" };
  assert.deepEqual(filterMenuTree([invalid], "all"), []);
  assert.deepEqual(filterMenuTree([{ name: "组", children: [page] }], ""), []);
  assert.throws(() => menuPages("app", [invalid]), /权限键/);
  assert.throws(() => menuPages("app", [page, { ...page, key: "other" }]), /路径/);
  assert.throws(() => menuPages("app", [page, page]), /权限键/);
});

test("补齐快照只追加缺项，重复执行无影响，拒绝孤立分组", () => {
  const records = structuredClone(permissions);
  records[0].name = "自定义";
  const before = structuredClone(records);
  addMissing([page], records);
  addMissing([page], records);
  assert.deepEqual(records.slice(0, before.length), before);
  assert.equal(records.length, before.length + 2);
  records.at(-1)!.groupId = 0;
  assert.throws(() => missingPages([page], records), /分组/);
});

test("有引用的角色和权限分组不能直接改键或删除", () => {
  assert.equal(update({ id: 1, key: "new" }).code, 500);
  assert.equal(deleteRoles({ idList: [1] }).code, 500);
  assert.equal(deletePermissions({ idList: [1] }).code, 500);
});
