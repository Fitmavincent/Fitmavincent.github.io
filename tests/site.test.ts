// Fast checks of the built site, without a browser. Run `npm run build` first.
import assert from "node:assert/strict"
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { before, describe, test } from "node:test"

const dist = "dist"
const origin = "https://fitmavincent.dev"
/** Old addresses that other sites link to. They must keep working. */
const keep = [
  "/powershell-batch-rename/",
  "/awesome-doco/",
  "/aws-cdk-azure-pipeline/",
  "/hello-world/",
]
/** Every post that isn't a draft, newest first. */
const posts = readdirSync("content/blog")
  .filter(name => existsSync(`content/blog/${name}/index.md`))
  .map(name => {
    const text = readFileSync(`content/blog/${name}/index.md`, "utf8")
    const date = /^date: *"?([\d: -]+)/m.exec(text)?.[1] ?? ""
    return { path: `/${name}/`, date, draft: /^draft: *true/m.test(text) }
  })
  .filter(post => !post.draft)
  .sort((a, b) => b.date.localeCompare(a.date))
  .map(post => post.path)
const pages = ["/", "/about/", ...posts, "/404.html"]

const fileFor = (path: string) =>
  join(dist, path.endsWith("/") ? `${path}index.html` : path)
const read = (path: string) => readFileSync(fileFor(path), "utf8")
const all = (text: string, pattern: RegExp) =>
  [...text.matchAll(pattern)].map(match => match[1] ?? "")
const decode = (text: string) =>
  text
    .replaceAll("&#38;", "&")
    .replaceAll("&amp;", "&")
    .replaceAll("&#39;", "'")
    .replaceAll("&quot;", '"')

const files = () =>
  readdirSync(dist, { recursive: true, encoding: "utf8" }).filter(file =>
    statSync(join(dist, file)).isFile(),
  )

/** Everything a page makes the browser fetch by itself. */
const fetched = (html: string) => {
  const sources = [
    ...all(
      html,
      /<(?:img|script|source|iframe|video|audio)\b[^>]*?\ssrc="([^"]+)"/g,
    ),
    ...all(html, /\ssrcset="([^"]+)"/g).flatMap(set =>
      set.split(",").map(part => part.trim().split(/\s+/)[0] ?? ""),
    ),
    ...all(html, /url\(["']?([^"')]+)["']?\)/g),
    ...all(html, /@import\s+(?:url\()?["']([^"']+)/g),
  ]
  const links = all(html, /(<link\b[^>]*>)/g)
    .filter(tag => !/rel="(?:canonical|alternate|sitemap)"/.test(tag))
    .flatMap(tag => all(tag, /href="([^"]+)"/g))
  return [...sources, ...links].filter(
    source => !source.startsWith("data:") && !source.startsWith("#"),
  )
}

const appsFile = readFileSync("content/apps.yaml", "utf8")
const field = (name: string) =>
  all(appsFile, new RegExp(`^ {2}${name}: *(.+?)(?: +#.*)?$`, "gm"))
const [names, urls, repos] = [field("name"), field("url"), field("releases")]

before(() => {
  assert.ok(existsSync(dist), "There is no dist/. Run `npm run build` first.")
})

describe("addresses", () => {
  for (const path of [
    ...pages,
    "/robots.txt",
    "/favicon.ico",
    "/manifest.webmanifest",
    "/sitemap.xml",
    "/rss.xml",
    "/og.png",
  ])
    test(`${path} exists`, () => assert.ok(existsSync(fileFor(path))))

  test("the old posts are where they always were", () => {
    for (const path of keep) assert.ok(posts.includes(path), path)
  })

  test("nothing else is published as a page", () => {
    const built = files().filter(file => file.endsWith(".html"))
    assert.deepEqual(
      built.map(file => join(dist, file)).sort(),
      pages.map(fileFor).sort(),
    )
  })

  test("/about/ sends people to the about section", () => {
    assert.match(
      read("/about/"),
      /http-equiv="refresh" content="0; url=\/#about"/,
    )
    assert.match(read("/"), /id="about"/)
  })

  test("the unfinished sample post is nowhere", () => {
    for (const file of files().filter(name =>
      /\.(html|xml|txt|js)$/.test(name),
    ))
      assert.doesNotMatch(
        readFileSync(join(dist, file), "utf8"),
        /new-beginnings|Vokalia|underconstruction/,
        file,
      )
  })

  test("the sitemap and the feed list every post", () => {
    const sitemap = all(read("/sitemap.xml"), /<loc>([^<]+)<\/loc>/g)
    assert.deepEqual(
      sitemap,
      ["/", ...posts].map(path => origin + path),
    )
    const feed = all(read("/rss.xml"), /<guid>([^<]+)<\/guid>/g)
    assert.deepEqual(
      feed,
      posts.map(path => origin + path),
    )
  })
})

describe("pages", () => {
  for (const path of pages)
    test(path, () => {
      const html = read(path)
      const only = (pattern: RegExp, what: string) => {
        const found = all(html, pattern)
        assert.equal(found.length, 1, `${what}: ${found.length}`)
        assert.ok(found[0]?.trim(), `${what} is empty`)
        return found[0]
      }
      only(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g, "h1")
      only(/<title>([^<]*)<\/title>/g, "title")
      only(/<meta name="description" content="([^"]*)"/g, "description")
      const canonical = only(
        /<link rel="canonical" href="([^"]*)"/g,
        "canonical",
      )
      assert.equal(canonical, origin + (path === "/about/" ? "/" : path))
      assert.equal(
        only(/<meta property="og:image" content="([^"]*)"/g, "og:image"),
        `${origin}/og.png`,
      )
      for (const facts of all(
        html,
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
      ))
        JSON.parse(facts)

      // Headings never skip a level.
      const levels = all(html, /<h([1-6])\b/g).map(Number)
      levels.reduce((last, level) => {
        assert.ok(level <= last + 1, `h${last} is followed by h${level}`)
        return level
      }, 0)

      for (const image of all(html, /(<img\b[^>]*>)/g))
        for (const attribute of [
          /\swidth="\d+"/,
          /\sheight="\d+"/,
          /\salt(?:=|\s|>)/,
        ])
          assert.match(image, attribute)
    })

  test("no two pages share a title", () => {
    const titles = pages.map(path => all(read(path), /<title>([^<]*)</g)[0])
    assert.equal(new Set(titles).size, titles.length)
  })
})

describe("links", () => {
  for (const path of pages)
    test(`every internal address on ${path} resolves`, () => {
      const html = read(path)
      const links = all(html, /<a\b[^>]*?\shref="([^"]+)"/g)
      for (const link of [...links, ...fetched(html)].map(decode)) {
        const url = new URL(link, origin + path)
        if (url.origin !== origin) continue
        const file = fileFor(decodeURIComponent(url.pathname))
        assert.ok(existsSync(file), `${link} leads nowhere`)
        if (url.hash)
          assert.ok(
            readFileSync(file, "utf8").includes(` id="${url.hash.slice(1)}"`),
            `${link} has no target`,
          )
      }
    })

  for (const path of pages)
    test(`${path} asks no other site for anything`, () => {
      for (const source of fetched(read(path)))
        assert.equal(new URL(decode(source), origin).origin, origin, source)
    })
})

describe("apps", () => {
  const home = () => decode(read("/"))

  test("the shelf follows the order of content/apps.yaml", () => {
    assert.ok(names.length >= 3)
    assert.deepEqual([urls.length, repos.length], [names.length, names.length])
    const onShelf = all(home(), /<h2 class="name"[^>]*>\s*<a [^>]*>([^<]+)</g)
    assert.deepEqual(onShelf, names)
  })

  names.forEach((name, i) =>
    test(`${name} has its website, its download and its version`, () => {
      const html = home()
      const linkTo = (url: string) =>
        [...html.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
          .filter(match => match[1] === url)
          .map(match => (match[2] ?? "").trim())
      assert.ok(linkTo(urls[i] ?? "").includes(`${name} website`))
      assert.deepEqual(
        linkTo(`https://github.com/${repos[i]}/releases/latest`),
        [`Download ${name}`],
      )
      const known = JSON.parse(readFileSync("src/data/releases.json", "utf8"))
      assert.ok(known[repos[i] ?? ""], "run npm run save-releases")
    }),
  )

  test("every version shown looks like one, with its date", () => {
    const shown = [
      ...home().matchAll(
        /data-version="[^"]+">([^<]+)<\/span>,\s*<time datetime="(\d{4}-\d\d-\d\d)">\d{1,2} [A-Z][a-z]{2} \d{4}</g,
      ),
    ]
    assert.equal(shown.length, names.length)
    for (const [, version] of shown) assert.match(version ?? "", /^\d+(\.\d+)+/)
  })
})

test("only resized pictures are published, never an original photo", () => {
  const originals = files().filter(
    file =>
      /\.(jpe?g|png|heic)$/i.test(file) &&
      !/^(og|icon-192|icon-512|apple-touch-icon)\.png$/.test(file),
  )
  assert.deepEqual(originals, [])
  // about-pic-3.jpg shows somebody's face on the laptop screen.
  assert.deepEqual(
    files().filter(file => /about-pic|profile-pic/.test(file)),
    [],
  )
})
