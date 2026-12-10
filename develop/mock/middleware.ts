import type { IncomingMessage, ServerResponse } from "node:http";
import { findHandler } from "./index";

async function readParams(req: IncomingMessage, url: URL) {
  if (req.method === "GET") {
    const params = Object.fromEntries(url.searchParams);
    return { ...params, ...(params.id ? { id: Number(params.id) } : {}) };
  }
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 1024 * 1024) throw Error("mock 请求体过大");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString() || "{}");
}

export const mockMiddleware = (freeLogin: boolean) => async (
  req: IncomingMessage, res: ServerResponse, next: () => void,
) => {
  const url = new URL(req.url || "/", "http://localhost");
  if (!url.pathname.startsWith("/api/")) return next();
  const handler = findHandler(req.method || "GET", url.pathname.slice(4));
  if (!handler) return next();
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  try {
    const token = String(req.headers.token || "");
    const userId = Number(/^mock-token-(\d+)$/.exec(token)?.[1] || (!token && freeLogin ? 1 : 0));
    const result = handler(await readParams(req, url), userId);
    res.end(JSON.stringify(result));
  } catch (error) {
    console.error("mock 请求失败", error);
    res.statusCode = 500;
    res.end(JSON.stringify({ code: 500, msg: "mock 请求失败", data: null }));
  }
};
