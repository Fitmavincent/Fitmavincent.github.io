// What the build does when GitHub answers, and when it doesn't.
import assert from "node:assert/strict"
import { createServer, type RequestListener } from "node:http"
import type { AddressInfo } from "node:net"
import { afterEach, beforeEach, mock, test } from "node:test"
import saved from "../src/data/releases.json" with { type: "json" }

const repo = "Fitmavincent/knotty-map-releases"
const known = saved[repo]
let run = 0
let warnings: string[] = []

/** Ask for a release from a stand-in for GitHub. Each call starts afresh. */
async function ask(answer: RequestListener | "offline", name = repo) {
  const server = createServer(answer === "offline" ? undefined : answer)
  await new Promise<void>(done => server.listen(0, "127.0.0.1", done))
  const { port } = server.address() as AddressInfo
  process.env["GITHUB_API_URL"] = `http://127.0.0.1:${port}`
  if (answer === "offline") server.close()
  const fresh = `../src/lib/releases.ts?${run++}`
  const { latestRelease } = (await import(
    fresh
  )) as typeof import("../src/lib/releases.ts")
  try {
    return await latestRelease(name)
  } finally {
    server.closeAllConnections()
    server.close()
  }
}
const reply =
  (body: unknown, status = 200): RequestListener =>
  (_request, response) => {
    response.writeHead(status, { "content-type": "application/json" })
    response.end(typeof body === "string" ? body : JSON.stringify(body))
  }

const before = { ...process.env }
beforeEach(() => {
  delete process.env["GITHUB_TOKEN"]
  delete process.env["GITHUB_ACTIONS"]
  warnings = []
  mock.method(console, "warn", (text: string) => warnings.push(text))
})
afterEach(() => {
  mock.restoreAll()
  process.env = { ...before }
})

test("uses GitHub’s answer, without a warning", async () => {
  const good = { tag_name: "v9.8.7", published_at: "2027-01-02T03:04:05Z" }
  assert.deepEqual(await ask(reply(good)), {
    version: "9.8.7",
    date: "2027-01-02T03:04:05.000Z",
  })
  assert.deepEqual(warnings, [])
})

test("sends GITHUB_TOKEN when there is one, and nothing when there isn’t", async () => {
  const sent: (string | undefined)[] = []
  const listen: RequestListener = (request, response) => {
    sent.push(request.headers.authorization)
    reply({ tag_name: "1.0", published_at: "2027-01-02" })(request, response)
  }
  await ask(listen)
  process.env["GITHUB_TOKEN"] = "abc"
  await ask(listen)
  assert.deepEqual(sent, [undefined, "Bearer abc"])
})

const failures: Record<string, RequestListener | "offline"> = {
  "GitHub is unreachable": "offline",
  "GitHub limits the rate": reply({ message: "API rate limit exceeded" }, 403),
  "GitHub is broken": reply("oops", 500),
  "the answer isn’t JSON": reply("<html>"),
  "the answer is null": reply(null),
  "the version is missing": reply({ published_at: "2027-01-02T03:04:05Z" }),
  "the version is nonsense": reply({
    tag_name: "<b>latest</b>",
    published_at: "2027-01-02T03:04:05Z",
  }),
  "the date is missing": reply({ tag_name: "v1.0.0" }),
}
for (const [name, answer] of Object.entries(failures))
  test(`falls back to the last known version, and says so, when ${name}`, async () => {
    assert.deepEqual(await ask(answer), known)
    assert.equal(warnings.length, 1)
    assert.match(warnings[0] ?? "", /last known version/)
  })

test("a new app without a last known version still builds", async () => {
  assert.equal(await ask("offline", "Fitmavincent/brand-new"), undefined)
  assert.match(warnings[0] ?? "", /leaves it out/)
})
