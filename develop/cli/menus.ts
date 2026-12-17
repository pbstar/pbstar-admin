import { readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import type { MenuItem } from "../../assets/utils/permission";
import { isAbsentExternal, root, type AppRecord } from "./registry";

// 接入外部仓库时只读静态数据，避免在 Node 中执行子应用源码。
function literal(node: ts.Node): unknown {
  if (ts.isStringLiteral(node)) return node.text;
  if (node.kind === ts.SyntaxKind.NullKeyword) return null;
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(literal);
  if (ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) return literal(node.expression);
  if (ts.isObjectLiteralExpression(node)) {
    return Object.fromEntries(node.properties.map(prop => {
      if (!ts.isPropertyAssignment(prop) || !(ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name))) {
        throw Error("菜单字段须使用静态属性");
      }
      return [prop.name.text, literal(prop.initializer)];
    }));
  }
  throw Error("菜单须为静态数组");
}

export function readMenus(dir: string): MenuItem[] {
  const file = join(dir, "src/constants/menus.ts");
  const source = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest);
  const entry = source.statements.find(ts.isExportAssignment)?.expression;
  const declarations = source.statements.filter(ts.isVariableStatement).flatMap(s => [...s.declarationList.declarations]);
  const value = entry && ts.isIdentifier(entry)
    ? declarations.find(d => ts.isIdentifier(d.name) && d.name.text === entry.text)?.initializer : entry;
  if (!value) throw Error(`${file} 缺少默认导出的菜单数组`);
  try {
    const items = literal(value);
    if (!Array.isArray(items)) throw Error("菜单须为数组");
    return items;
  } catch (error) {
    throw Error(`${file} ${error}`);
  }
}

export type Page = { appKey: string; key: string; url: string; name: string };

export function menuPages(appKey: string, items: MenuItem[], keys = new Set<string>()): Page[] {
  const paths = new Set<string>();
  const file = `${appKey}/src/constants/menus.ts`;
  function visit(item: MenuItem): Page[] {
    if (!item.name?.trim()) throw Error(`${file} 缺少名称`);
    if (item.children?.length && !item.url) return item.children.flatMap(visit);
    const { key, name, url } = item;
    if (!key || key === "all" || /[,\s]/.test(key) || keys.has(key)) throw Error(`${file} ${name} 权限键缺失、无效或重复 ${key}`);
    if (!url?.startsWith("/") || paths.has(url) || item.children?.length) throw Error(`${file} ${name} 路径无效或重复 ${url}`);
    keys.add(key);
    paths.add(url);
    return [{ appKey, name, key, url }];
  }
  return items.flatMap(visit);
}

export function catalog(apps: AppRecord[]) {
  const keys = new Set<string>();
  return apps.filter(app => !isAbsentExternal(app)).flatMap(({ appKey }) =>
    menuPages(appKey, readMenus(join(root, "apps", appKey)), keys));
}
