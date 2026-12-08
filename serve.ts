// Tiny static server for local play-testing the game folder.
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join, extname } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "game");
const types: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
createServer((request, response) => {
  const path = (request.url || "/").split("?")[0];
  const file = join(root, path === "/" ? "index.html" : path);
  if (!existsSync(file)) { response.writeHead(404); response.end("not found"); return; }
  response.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream" });
  response.end(readFileSync(file));
}).listen(8080, () => console.log("SOL Y SOMBRA at http://localhost:8080"));
