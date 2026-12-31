import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const workerPath = resolve(projectRoot, "dist/server/index.js");
const manifestPath = resolve(projectRoot, "dist/.openai/hosting.json");

const [source, manifest] = await Promise.all([
  readFile(workerPath, "utf8"),
  readFile(manifestPath, "utf8"),
]);
JSON.parse(manifest);

// A data URL forces ESM parsing even though the deployment archive has no package.json.
const moduleUrl = `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`;
const workerModule = await import(moduleUrl);
assert.equal(
  typeof workerModule.default?.fetch,
  "function",
  `${pathToFileURL(workerPath)} must export default.fetch`,
);

console.log("Artifact is valid ESM and exports default.fetch");

const page = await readFile(resolve(projectRoot, "index.html"), "utf8");
const response = await workerModule.default.fetch(new Request("https://example.test/"), {});
assert.equal(response.status, 200);
assert.equal(await response.text(), page, "Worker and static page must match");
assert.doesNotMatch(page, /가맹|프랜차이즈|인테리어|창업|franchise|동탄점|평택안중점|store-dongtan|store-anjung/i);
for (const [, id] of page.matchAll(/href="#([^"]+)"/g)) {
  assert.ok(page.includes('id="' + id + '"'), "Missing anchor: " + id);
}
for (const path of new Set(page.match(/assets\/[\w./-]+\.(?:png|jpg|mp4)/g))) {
  await readFile(resolve(projectRoot, "dist", path));
}
for (const route of ["/robots.txt", "/sitemap.xml", "/googleebc0f5d36b894d95.html", "/naver2b4a163f08b9b6cbda776794ee7eec92.html"]) {
  const res = await workerModule.default.fetch(new Request("https://example.test" + route), {});
  assert.equal(res.status, 200);
  assert.equal(await res.text(), await readFile(resolve(projectRoot, route.slice(1)), "utf8"));
}
console.log("Static page, worker, links, verification files and assets are valid");
