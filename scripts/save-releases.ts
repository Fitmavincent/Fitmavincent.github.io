// Save today's versions as the "last known" ones: npm run save-releases
import { readFile, writeFile } from "node:fs/promises"
import { fetchRelease } from "../src/lib/releases.ts"

const apps = await readFile("content/apps.yaml", "utf8")
const repos = [...apps.matchAll(/^ {2}releases: *(\S+)/gm)].map(
  match => match[1] as string,
)
const releases = await Promise.all(
  repos.map(async repo => [repo, await fetchRelease(repo)] as const),
)

await writeFile(
  "src/data/releases.json",
  JSON.stringify(Object.fromEntries(releases), null, 2) + "\n",
)
for (const [repo, { version }] of releases) console.log(`${repo} ${version}`)
