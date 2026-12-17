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
  await page.addInitScript(() => {
    if (window === top && !sessionStorage.getItem("initialized")) {
      localStorage.setItem("p_token", "mock-token-1");
      sessionStorage.setItem("initialized", "1");
    }
  });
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

async function delayPageTwo(page) {
  const calls = [];
  let release;
  const pause = new Promise(resolve => { release = resolve; });
  await page.route("**/system/user/getList", async route => {
    const { pageNumber, pageSize } = route.request().postDataJSON();
    calls.push({ pageNumber, pageSize });
    if (pageNumber === 2) await pause;
    const list = [{ id: pageNumber, name: "第" + pageNumber + "页用户" }];
    await route.fulfill({ json: { code: 200, data: { list, total: 36 } } });
  });
  return { calls, release };
}

test("快速翻页只展示最新结果，调整每页条数只查询修正后的页码", async t => {
  const page = await open(t);
  const { calls, release } = await delayPageTwo(page);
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
  calls.length = 0;
  await page.locator(".el-pagination__sizes .el-select").click();
  await page.locator(".el-select-dropdown__item:visible").filter({ hasText: "20" }).first().click();
  await page.getByText("第2页用户").first().waitFor();
  assert.deepEqual(calls, [{ pageNumber: 2, pageSize: 20 }]);
});

test("系统入口失败后点击同应用的角色菜单，加载新目标", async t => {
  const page = await open(t);
  await page.route("http://localhost:8801/", route => route.abort(), { times: 1 });
  await switchApp(page, "system");
  await page.locator(".app-load-error").waitFor();
  await page.locator(".sidebar").getByText("角色管理").click();
  await check(page, "system", "role", "角色管理");
});

test("角色页面脚本失败，原地址重试，不重载系统入口", async t => {
  const page = await open(t);
  await switchApp(page, "system");
  await check(page, "system", "user", "用户管理");
  let entries = 0;
  page.on("request", req => { if (req.url() === "http://localhost:8801/") entries++; });
  await page.route(/:8801\/.*\.js(\?.*)?$/, route => route.abort(), { times: 1 });
  await page.locator(".sidebar").getByText("角色管理").click();
  await page.locator(".app-load-error").waitFor();
  assert.equal(await page.locator(".subapp h1:visible").count(), 0);
  const url = page.url();
  await page.getByRole("button", { name: "重试" }).click();
  await check(page, "system", "role", "角色管理");
  assert.equal(page.url(), url);
  assert.equal(entries, 0);
});

test("恢复登录遇到网络故障保留凭据，重试回原页面，未知路径进入 404", async t => {
  const page = await open(t);
  await page.route("**/main/loginByToken", route => route.abort(), { times: 1 });
  await page.goto(origin + "/admin/system?system=%2Frole", { waitUntil: "domcontentloaded" });
  await page.locator(".app-load-error").waitFor();
  assert.equal(await page.locator(".workspace").count(), 0);
  assert.equal(await page.evaluate(() => localStorage.p_token), "mock-token-1");
  await page.getByRole("button", { name: "重试" }).click();
  await check(page, "system", "role", "角色管理");
  await page.goto(origin + "/admin/system?system=%2Fmissing", { waitUntil: "domcontentloaded" });
  await page.waitForURL(origin + "/404");
});

test("旧会话 401 忽略，当前会话 HTTP 401 统一退出", async t => {
  const page = await open(t);
  await page.route("**/system/user/getList", async route => {
    await page.evaluate(() => localStorage.setItem("p_session", "next-session"));
    await route.fulfill({ json: { code: 401 } });
  });
  await switchApp(page, "system");
  await page.locator(".subapp .el-table__empty-text").waitFor();
  await page.locator(".el-table .el-loading-mask").waitFor({ state: "hidden" });
  assert.equal(await page.evaluate(() => localStorage.p_token), "mock-token-1");
  await page.route("**/system/role/getList", route => route.fulfill({ status: 401 }));
  await page.locator(".sidebar").getByText("角色管理").click();
  await page.waitForURL(origin + "/login");
  assert.equal(await page.evaluate(() => localStorage.getItem("p_token")), null);
});

test("恢复登录时业务 401 清除失效凭据", async t => {
  const page = await open(t);
  await page.evaluate(() => localStorage.setItem("p_token", "invalid"));
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForURL(origin + "/login");
  assert.equal(await page.evaluate(() => localStorage.getItem("p_token")), null);
});

async function openPermissions(t) {
  const page = await open(t);
  await switchApp(page, "system");
  await check(page, "system", "user", "用户管理");
  await page.locator(".sidebar").getByText("权限管理").click();
  await check(page, "system", "permission", "权限管理");
  return page;
}

test("权限树按最后选择展示，分组搜索不查询所有应用", async t => {
  const page = await openPermissions(t);
  const calls = [];
  let release;
  const pause = new Promise(resolve => { release = resolve; });
  await page.route("**/permission/getList", async route => {
    const { appKey } = route.request().postDataJSON();
    calls.push(appKey);
    if (appKey === "example") await pause;
    await route.continue();
  });
  const tree = page.locator(".app-tree");
  const pending = page.waitForRequest("**/permission/getList");
  await tree.getByText("示例应用").click();
  await pending;
  await tree.getByText("外部应用").click();
  const rows = page.locator(".el-table__row:visible");
  await rows.first().getByText("外部应用", { exact: true }).waitFor();
  const response = page.waitForResponse("**/permission/getList");
  release();
  await (await response).finished();
  await page.waitForTimeout(150);
  assert.match(await rows.first().innerText(), /外部应用/);
  await tree.getByText("内置应用").click();
  await page.getByRole("button", { name: "搜索" }).click();
  await page.locator(".el-table__empty-text").waitFor();
  assert.deepEqual(calls, ["example", "out-app"]);
});

test("详情未返回时禁用保存，双击只请求一次，失败后保留输入", async t => {
  const page = await open(t);
  await switchApp(page, "system");
  await check(page, "system", "user", "用户管理");
  let release;
  const pause = new Promise(resolve => { release = resolve; });
  await page.route("**/user/getDetail?*", async route => { await pause; await route.continue(); });
  const drawer = page.locator(".el-drawer:visible");
  const save = drawer.getByRole("button", { name: "保存" });
  await page.locator(".el-table__row:visible").first().getByText("编辑").click();
  await save.waitFor();
  assert.ok(await save.isDisabled());
  release();
  await drawer.locator(".el-button--primary:enabled").waitFor();
  const field = drawer.getByPlaceholder("请输入姓名");
  await field.fill("保留输入");
  let calls = 0;
  await page.route("**/system/user/update", route => {
    calls++;
    return route.fulfill({ json: { code: 500, msg: "模拟保存失败" } });
  });
  await save.evaluate(el => { el.click(); el.click(); });
  await page.getByText("模拟保存失败").waitFor();
  assert.equal(calls, 1);
  assert.equal(await field.inputValue(), "保留输入");
  assert.ok(await save.isEnabled());
});
