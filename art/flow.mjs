// Runs Flow jobs through flow-mcp: node flow.mjs <job.json> ...   job = {tool, args}. Images only, 0 credits.
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const root = `${homedir()}/flow-mcp`;
const req = createRequire(`${root}/package.json`);
const { Client } = await import(pathToFileURL(req.resolve("@modelcontextprotocol/sdk/client/index.js")));
const { StdioClientTransport } = await import(pathToFileURL(req.resolve("@modelcontextprotocol/sdk/client/stdio.js")));
const c = new Client({ name: "harpra", version: "1" });
await c.connect(new StdioClientTransport({ command: "node", args: [`${root}/dist/index.js`], stderr: "inherit",
  env: { ...process.env, FLOW_MCP_CHROME: "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser" } }));
const call = async (name, args) => {
  const r = await c.callTool({ name, arguments: args });
  const t = r.content.map((x) => x.text ?? "").join("\n");
  if (r.isError) throw new Error(t);
  return JSON.parse(t);
};
for (const f of process.argv.slice(2)) {
  const { tool, args } = JSON.parse(readFileSync(f, "utf8"));
  let r = await call(tool, args);
  const ids = r.jobs?.map((j) => j.id) ?? [r.task_id ?? r.job_id ?? r.id].filter(Boolean);
  if (ids.length) do r = await call("flow_wait", { job_ids: ids }); while (!r.finished);
  const brief = (r.jobs ?? [r]).map(({ prompt, ...j }) => j);
  console.log(f, JSON.stringify(brief, null, 1).slice(0, 5000));
}
await c.close();
process.exit(0);
