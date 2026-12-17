import apps from "../../apps/apps.json" with { type: "json" };
import { transact } from "../mock/persist";
import { availableApps, validateRegistry } from "./registry";
import { catalog } from "./menus";
import { missingPages, addMissing } from "./permissions";

validateRegistry(apps);
const pages = catalog(availableApps(apps));
const missing = transact(() => missingPages(pages), false);
if (missing.length) transact(() => addMissing(missing), true);
console.log("本地 Mock 补齐菜单", missing.map(page => page.key));
