import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
const page = await readFile(resolve(root, "index.html"), "utf8");
const files = {
  "/robots.txt": "text/plain; charset=utf-8",
  "/sitemap.xml": "application/xml; charset=utf-8",
  "/googleebc0f5d36b894d95.html": "text/html; charset=utf-8",
  "/naver2b4a163f08b9b6cbda776794ee7eec92.html": "text/html; charset=utf-8",
};
const documents = {};
for (const [path, type] of Object.entries(files)) {
  documents[path] = { type, body: await readFile(resolve(root, path.slice(1)), "utf8") };
}
const source = `// Generated from index.html by scripts/sync-worker.mjs.
const page = ${JSON.stringify(page)};
const documents = ${JSON.stringify(documents)};
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === "/" || pathname === "/index.html") {
      return new Response(page, {
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "public, max-age=300",
          "x-content-type-options": "nosniff",
          "referrer-policy": "strict-origin-when-cross-origin",
        },
      });
    }
    if (Object.hasOwn(documents, pathname)) {
      const doc = documents[pathname];
      return new Response(doc.body, { headers: { "content-type": doc.type } });
    }
    if (pathname.startsWith("/assets/") && env?.ASSETS?.fetch) {
      return env.ASSETS.fetch(request);
    }
    return new Response("Not found", { status: 404 });
  },
};
`;
await writeFile(resolve(root, "worker/index.js"), source);
