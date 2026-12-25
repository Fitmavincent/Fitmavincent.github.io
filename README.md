# fitmavincent.dev

Vince’s site: desktop apps you can try in the page, a few smaller things, and
some old posts. It is built with [Astro](https://astro.build) into plain HTML
and CSS. JavaScript only runs the demos; everything else works without it.

## Running it

You need the Node version in `.node-version` or newer.

```sh
npm ci
npm run dev       # work on it, with live reload
npm run build     # build the site into dist/
npm run preview   # look at the built site
```

## Checking it

```sh
npm run check         # everything below, and the build: about half a minute
npm run typecheck     # types, and the content files
npm run lint          # formatting; npm run format fixes it
npm test              # the built site, without a browser: build first
npm run test:browser  # the built site in Chromium, WebKit and Firefox
```

Before the first `test:browser`, run `npx playwright install`.

## The package left out

Astro installs SVGO, which shrinks SVG files, but only runs it when it is turned
on in `astro.config.ts`. It isn’t here, so `package.json` puts the empty package
in `scripts/no-svgo/` in its place. To use SVGO, remove both `svgo` lines from
`package.json`, delete that folder and run `npm install`.

## Where things are

| Path                          | What it holds                                |
| ----------------------------- | -------------------------------------------- |
| `content/apps.yaml`           | the boxed apps, in shelf order               |
| `content/smaller-things.yaml` | the packets on pegs                          |
| `content/blog/`               | the posts, one folder each                   |
| `src/data/site.ts`            | contact details and the smaller things intro |
| `src/data/releases.json`      | the last known version of each app           |
| `src/components/demos/`       | the three working demos                      |
| `src/components/Tiger.astro`  | the tiger that presses Worklog Solo’s button |

`src/content.config.ts` checks every content file. A mistake stops the build
and names the field.

`content/assets/` holds original photos and is never published. One of them,
`about-pic-3.jpg`, shows somebody’s face on a laptop screen: only use the crop
in `src/assets/`.

## Adding an app

1. Put its icon in `content/apps/`, and a screenshot if it has no demo.
2. Add an entry to `content/apps.yaml`, where you want it on the shelf. Three
   apps fill a shelf; a fourth starts another.
3. Run `npm run save-releases`, so there is a version to fall back on.

```yaml
- id: my-app # used in addresses: /#my-app
  name: My App
  url: https://example.com/
  slogan: The app’s own headline.
  summary: One short sentence, shown under each post.
  icon: ./apps/my-app-icon.png
  category: UtilitiesApplication # a schema.org application category
  releases: owner/repository # the public GitHub repository with the downloads
  price: [Free, to download] # a big word, then the rest
  runsOn:
    - macOS 14+
  box:
    shape: square # wide, square or tall
    colour: "#661702"
    side: "#3d0b00"
    button: "#ff7a0a"
    # text, buttonSide and buttonText are worked out if you leave them out
  window:
    screenshot: ./apps/my-app.png
    alt: What the screenshot shows.
```

An app can also have a full-width `band` further down the page. Copy one from
an app that has it. Its colours should match the edges of its picture. Use an
SVG if it’s a drawing. A photo or screenshot should be at least 1500 pixels wide,
or it looks blurry on a sharp screen.

A working demo needs a component in `src/components/demos/`, a script in
`src/scripts/demos/`, and its name in `src/content.config.ts`,
`src/components/AppBox.astro` and `src/scripts/home.ts`.

The share image names the apps. If they change, edit
`scripts/share-image/share-image.html` and run `npm run share-image`.

## Adding a smaller thing

Add an entry to `content/smaller-things.yaml`, then check that the
`smallerThings` line in `src/data/site.ts` is still true.

## Adding a post

Make a folder in `content/blog/`. Its name becomes the address, so
`content/blog/my-post/index.md` is published at `/my-post/`.

```yaml
---
title: My post
date: "2027-01-31 18:00:00" # Brisbane time
description: One sentence, shown under the title and in search results.
cover: ./picture.jpg # optional
coverAlt: What the cover shows. # needed with a cover
draft: true # optional: leaves the post out of the site
---
```

Start headings in the text at a single `#`. The page title is the main heading, so
each one moves down a level.

The post joins the feed and the site map by itself. The home page doesn’t list
posts, so link to it from wherever you want people to find it.

## Versions and dates

Each build asks GitHub for the latest release of every app and shows its version
and date, in Brisbane time. If `GITHUB_TOKEN` is set, it is used, which allows
more requests.

If GitHub doesn’t answer, the build warns, uses `src/data/releases.json` and
carries on. An app that isn’t in that file is shown without a version. Run
`npm run save-releases` now and then to keep the file fresh.

A new release shows up on the site only after the next build.

## Deploying

Push to `source`, and the site goes live by itself.

- **On commit**, [Lefthook](https://lefthook.dev) checks the staged files for
  stray spaces and formatting. If code or content changed, it checks the types
  too.
- **On push**, to any branch, it runs `npm run check`. If something fails,
  nothing is pushed.
- **On GitHub**, the same checks run again, because a pull request merged on
  the website never passes through Lefthook. If they pass, the built site goes
  to the `master` branch, which GitHub Pages serves. If they fail, the live
  site stays as it is.

Pull requests are checked but not published. `npm ci` installs the hooks. The
steps are in `lefthook.yml` and `.github/workflows/publish.yml`. Don’t edit
`master` by hand: the next release replaces everything in it.

Only the newest commit on `source` is published. If you push twice in a row,
the first one may be skipped.

### Rebuilding by hand

GitHub also rebuilds the site every night, to pick up new app releases. To do
it sooner, open **Actions → Check and publish → Run workflow** on GitHub, or run:

```sh
gh workflow run publish.yml
```

GitHub stops the nightly rebuild when nothing has happened in the repository for
60 days. Pushes and merges are not affected. To start it again:

```sh
gh workflow enable publish.yml
```

### Undoing a bad release

Revert the commit and push. Re-running an old run on GitHub doesn’t work: it is
no longer the newest commit.

```sh
git revert <commit>        # for a merge: git revert -m 1 <commit>
git push
```

### Skipping the hooks

In an emergency, add `--no-verify`. GitHub still runs the checks before it
publishes.

```sh
git commit --no-verify
git push --no-verify
```
