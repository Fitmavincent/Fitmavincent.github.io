import { getCollection } from "astro:content"
import appsFile from "../../content/apps.yaml?raw"
import smallerThingsFile from "../../content/smaller-things.yaml?raw"

/** Astro hands entries back sorted by id. Put them in the order of their file. */
function inFileOrder<T extends { id: string }>(file: string, entries: T[]) {
  const ids = [...file.matchAll(/^- id: *(\S+)/gm)].map(match => match[1])
  return entries
    .map(entry => {
      const place = ids.indexOf(entry.id)
      if (place < 0)
        throw new Error(`Start ${entry.id} with "- id: ${entry.id}"`)
      return { entry, place }
    })
    .sort((a, b) => a.place - b.place)
    .map(({ entry }) => entry)
}

/** The apps in shelf order, which is their order in content/apps.yaml. */
export const getApps = async () =>
  inFileOrder(appsFile, await getCollection("apps")).map(app => app.data)

export const getSmallerThings = async () =>
  inFileOrder(smallerThingsFile, await getCollection("smallerThings")).map(
    thing => thing.data,
  )

/** Every published post, newest first. */
export const getPosts = async () =>
  (await getCollection("posts", post => !post.data.draft)).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  )

/** "Knotty Map, Move My App and Worklog Solo" */
export const listNames = (things: { name: string }[]) =>
  new Intl.ListFormat("en-AU").format(things.map(thing => thing.name))
