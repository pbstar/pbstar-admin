import { test } from "node:test";
import assert from "node:assert/strict";
import registry from "../apps/apps.json" with { type: "json" };
import { validateRegistry, validateReleaseApp } from "../develop/cli/registry";
import { filterMenuTree } from "../assets/utils/permission";

test("应用标识、端口和保留名冲突不能进入构建", () => {
  const app = registry[0];
  validateRegistry(registry);
  assert.throws(() => validateRegistry([app, app]), /标识/);
  assert.throws(() => validateRegistry([app, { ...app, appKey: "other" }]), /端口/);
  assert.throws(() => validateRegistry([{ ...app, appKey: "main" }]), /标识/);
  assert.throws(() => validateReleaseApp({ ...app, proUrl: "" }, true), /proUrl/);
});

test("权限过滤不修改原始菜单，隐藏空分组", () => {
  const tree = [{ name: "组", children: [{ name: "列表", key: "list", url: "/list" }] }];
  assert.deepEqual(filterMenuTree(tree, "other"), []);
  assert.deepEqual(filterMenuTree(tree, "list"), tree);
  assert.equal(tree[0].children.length, 1);
});
