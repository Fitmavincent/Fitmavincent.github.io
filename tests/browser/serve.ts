// Serves dist/ to the browser tests the way GitHub Pages does. Not `astro
// preview`: that allows one server per project, so it would clash with one you
// already have open, and it leaves the foreground when an AI agent starts it.
import { existsSync, readFileSync, statSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join, normalize } from "node:path"

const types: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".woff2": "font/woff2",
  ".avif": "image/avif",
  ".webp": "image/webp",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
}

if (!existsSync("dist/index.html"))
  throw new Error("There is no dist/. Run `npm run build` first.")

createServer((request, response) => {
  const { pathname } = new URL(request.url ?? "/", "http://localhost")
  let file = join("dist", normalize(decodeURIComponent(pathname)))
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!pathname.endsWith("/")) {
      response.writeHead(301, { location: `${pathname}/` }).end()
      return
    }
    file = join(file, "index.html")
  }
  const found = existsSync(file)
  if (!found) file = "dist/404.html"
  response
    .writeHead(found ? 200 : 404, {
      "content-type": types[extname(file)] ?? "application/octet-stream",
    })
    .end(readFileSync(file))
}).listen(Number(process.argv[2]), "127.0.0.1")
