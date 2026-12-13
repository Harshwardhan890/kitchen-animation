import { createRequire } from "node:module"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url";
const root=`${homedir()}/flow-mcp`; const req = createRequire(`${root}/package.json`); const pw = await import(pathToFileURL(req.resolve("playwright-core")));
const { downloadMedia } = await import(pathToFileURL(`${root}/dist/flow.js`));
const b = await (pw.chromium ?? pw.default.chromium).connectOverCDP("http://127.0.0.1:9333");
const p = b.contexts()[0].pages().find((p) => p.url().includes("flow.google.com"));
const ids = process.argv[3].split(",");
for (const [i,id] of ids.entries()) { try { console.log(i, await downloadMedia(p, id, `${process.argv[2]}/r${String(i).padStart(2,"0")}`)); } catch (e) { console.log(i, "FAIL", String(e).slice(0,200)); } }
process.exit(0);
