import { createServer } from "node:http";
import { login, requireSession } from "./auth.js";
import { ApiError, check, readDb } from "./db.js";
import { routes } from "./routes.js";

async function readInput(req, url) {
  if (req.method === "GET") {
    const input = Object.fromEntries(url.searchParams);
    if (input.id) input.id = Number(input.id);
    return input;
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    check(size <= 1024 * 1024, "请求体过大", 413);
    chunks.push(chunk);
  }
  let input;
  try {
    input = JSON.parse(Buffer.concat(chunks).toString() || "{}");
  } catch {
    throw new ApiError("请求不是有效 JSON");
  }
  check(
    input && typeof input === "object" && !Array.isArray(input),
    "请求参数无效",
  );
  return input;
}

const server = createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  try {
    const url = new URL(req.url, "http://localhost");
    const handle = routes.get(req.method + " " + url.pathname);
    check(handle, "接口不存在", 404);
    const input = await readInput(req, url);
    const db = readDb();
    const session =
      handle === login ? undefined : requireSession(db, req.headers.token);
    const data = handle(db, input, session);
    res.end(JSON.stringify({ code: 200, msg: "操作成功", data: data ?? null }));
  } catch (error) {
    if (!(error instanceof ApiError)) {
      console.error(error);
      error = new ApiError("服务异常", 500);
    }
    const { code, message } = error;
    // 表单校验错误由前端按业务码展示，登录失效由公共请求层处理。
    res.statusCode = code === 400 ? 200 : code;
    res.end(JSON.stringify({ code, msg: message, data: null }));
  }
});

const host = process.env.HOST || "127.0.0.1";
server.listen(Number(process.env.PORT || 8900), host, () => {
  console.log(`PbstarAdmin API  http://${host}:${server.address().port}`);
});
