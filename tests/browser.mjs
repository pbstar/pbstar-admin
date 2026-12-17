import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { test, after } from "node:test";

const origin = "http://localhost:8800";
const browser = await chromium.launch({ channel: "chrome" });
after(() => browser.close());

async function open(t) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  page.setDefaultTimeout(15000);
  await page.route("**/*", route => route.continue());
  await page.addInitScript(() => localStorage.setItem("p_token", "mock-token-1"));
  await page.goto(origin + "/admin/pHome", { waitUntil: "domcontentloaded" });
  await page.locator(".app-grid").waitFor();
  return page;
}

async function switchApp(page, key) {
  await page.locator(".apps.header-action").click();
  await page.locator(`.app-groups [data-app="${key}"]:visible`).click();
}

async function check(page, key, path, title) {
  const url = `/admin/${key}?${key}=%2F${path}`;
  await page.waitForURL(origin + url);
  await page.locator(".tab-strip .active a").getByText(title, { exact: true }).waitFor();
  if (key === "out-app") {
    await page.locator(".subapp").getByText("list", { exact: true }).first().waitFor();
  } else {
    await page.locator(".subapp h1").getByText(title, { exact: true }).waitFor();
    await page.locator(".el-table__row:visible").first().waitFor();
  }
  await page.locator(".subapp-container > .p-loading-mask").waitFor({ state: "hidden" });
  assert.equal(page.url(), origin + url);
  const state = await page.evaluate(() => history.state);
  assert.equal(state.current, url);
  return state.position;
}

test("用户、角色、示例连续后退和前进，再通过页签回到角色", async t => {
  const page = await open(t);
  const user = () => check(page, "system", "user", "用户管理");
  const role = () => check(page, "system", "role", "角色管理");
  const list = () => check(page, "example", "list", "用户列表");
  await switchApp(page, "system");
  const start = await user();
  await page.locator(".sidebar").getByText("角色管理").click();
  assert.equal(await role(), start + 1);
  await switchApp(page, "example");
  assert.equal(await list(), start + 2);
  for (const [dir, target, offset] of [[-1, role, 1], [-1, user, 0], [1, role, 1], [1, list, 2]]) {
    await page.evaluate(step => history.go(step), dir);
    assert.equal(await target(), start + offset);
  }
  const request = page.waitForResponse("**/system/role/getList");
  await page.locator(".tab-strip a").getByText("角色管理").click();
  assert.equal((await request).status(), 200);
  await role();
});

test("示例入口延迟时可连续切换应用，迟到响应不会抢回页面", async t => {
  const page = await open(t);
  let release;
  const pause = new Promise(resolve => { release = resolve; });
  await page.route("http://localhost:8802/", async route => {
    await pause;
    await route.continue();
  });
  const entry = page.waitForRequest("http://localhost:8802/");
  await switchApp(page, "example");
  await entry;
  await switchApp(page, "system");
  await page.waitForURL("**/admin/system?*");
  await switchApp(page, "out-app");
  await check(page, "out-app", "list", "列表");
  release();
  await page.waitForTimeout(1200);
  await check(page, "out-app", "list", "列表");
});

test("外部应用入口失败，恢复后原地址重试", async t => {
  const page = await open(t);
  await page.route("http://localhost:8803/", route => route.abort(), { times: 1 });
  await switchApp(page, "out-app");
  await page.locator(".app-load-error").waitFor();
  const url = page.url();
  await page.getByRole("button", { name: "重试" }).click();
  await check(page, "out-app", "list", "列表");
  assert.equal(page.url(), url);
});

test("第 2 页晚于第 3 页返回时保留最新结果", async t => {
  const page = await open(t);
  let release;
  const pause = new Promise(resolve => { release = resolve; });
  await page.route("**/system/user/getList", async route => {
    const { pageNumber } = route.request().postDataJSON();
    if (pageNumber === 2) await pause;
    const list = [{ id: pageNumber, name: "第" + pageNumber + "页用户" }];
    await route.fulfill({ json: { code: 200, data: { list, total: 36 } } });
  });
  await switchApp(page, "system");
  await check(page, "system", "user", "用户管理");
  const pager = page.locator(".el-pager");
  const second = page.waitForRequest("**/system/user/getList");
  await pager.getByText("2", { exact: true }).click();
  await second;
  await pager.getByText("3", { exact: true }).click();
  await page.getByText("第3页用户").first().waitFor();
  const response = page.waitForResponse("**/system/user/getList");
  release();
  await (await response).finished();
  await page.waitForTimeout(150);
  assert.equal(await page.locator(".el-pager .is-active").innerText(), "3");
  assert.match(await page.locator(".el-table__row:visible").first().innerText(), /第3页用户/);
});
