import apps from "../../apps/apps.json" with { type: "json" };
import { transact } from "../mock/persist";
import { availableApps, validateRegistry } from "./registry";
import { catalog } from "./menus";
import { missingPages, addMissing } from "./permissions";
import { banner, ok } from "./ui";

banner("同步 Mock 菜单");
validateRegistry(apps);
const pages = catalog(availableApps(apps));
const missing = transact(() => missingPages(pages), false);
if (missing.length) transact(() => addMissing(missing), true);
for (const page of missing) ok(`${page.appKey} / ${page.key}`);
ok(missing.length ? `已补齐 ${missing.length} 个菜单` : "菜单已是最新");
