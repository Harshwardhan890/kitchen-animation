// Screenshot of the Flow window, for checking on a batch: node peek.mjs out.png
import { createRequire } from "node:module"; import { homedir } from "node:os"; import { pathToFileURL } from "node:url";
const req = createRequire(`${homedir()}/flow-mcp/package.json`);
const pw = await import(pathToFileURL(req.resolve("playwright-core")));
const b = await (pw.chromium ?? pw.default.chromium).connectOverCDP("http://127.0.0.1:9333");
const p = b.contexts()[0].pages().find((p) => p.url().includes("flow.google.com"));
await p.screenshot({ path: process.argv[2] }); process.exit(0);
