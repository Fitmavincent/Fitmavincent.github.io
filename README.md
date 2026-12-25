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
npm run typecheck     # types, and the content files
npm run lint          # formatting; npm run format fixes it
npm test              # the built site, without a browser: build first
npm run test:browser  # the built site in Chromium, WebKit and Firefox
```

Before the first `test:browser`, run `npx playwright install`.

## Where things are

| Path                          | What it holds                                |
| ----------------------------- | -------------------------------------------- |
| `content/apps.yaml`           | the boxed apps, in shelf order               |
| `content/smaller-things.yaml` | the packets on pegs                          |
| `content/blog/`               | the posts, one folder each                   |
| `src/data/site.ts`            | contact details and the two section intros   |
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
an app that has it. Its colours should match the edges of its picture.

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
description: One sentence, for the list and for search engines.
cover: ./picture.jpg # optional
coverAlt: What the cover shows. # needed with a cover
draft: true # optional: leaves the post out of the site
---
```

Start headings in the text at a single `#`. The page title is the main heading, so
each one moves down a level.

Then check the `oldPosts` line in `src/data/site.ts`: it names the years.

## Versions and dates

Each build asks GitHub for the latest release of every app and shows its version
and date, in Brisbane time. If `GITHUB_TOKEN` is set, it is used, which allows
more requests.

If GitHub doesn’t answer, the build warns, uses `src/data/releases.json` and
carries on. An app that isn’t in that file is shown without a version. Run
`npm run save-releases` now and then to keep the file fresh.

A new release shows up on the site only after the next build.

## Deploying
