import { cpSync, existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const projectRoot = process.cwd();
const standaloneRoot = resolve(projectRoot, ".next", "standalone");
const staticSource = resolve(projectRoot, ".next", "static");
const staticTarget = resolve(standaloneRoot, ".next", "static");
const publicSource = resolve(projectRoot, "public");
const publicTarget = resolve(standaloneRoot, "public");

if (!existsSync(resolve(standaloneRoot, "server.js"))) {
  throw new Error("Next.js standalone server was not generated. Run `npm run build` first.");
}

mkdirSync(resolve(standaloneRoot, ".next"), { recursive: true });
if (existsSync(staticSource)) {
  cpSync(staticSource, staticTarget, { recursive: true, force: true });
}
if (existsSync(publicSource)) {
  cpSync(publicSource, publicTarget, { recursive: true, force: true });
}

console.log("Prepared Next.js standalone files for Electron packaging.");
