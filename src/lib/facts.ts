// Facts for search engines (schema.org). State only what the page itself says.
import type { CollectionEntry } from "astro:content"
import { site } from "../data/site"
import { latestRelease } from "./releases"

const id = (name: string) => `${site.url}/#${name}`

export const vince = {
  "@type": "Person",
  "@id": id("vince"),
  name: site.name,
  url: `${site.url}/`,
  image: `${site.url}/icon-512.png`,
  jobTitle: "Product engineer",
  homeLocation: { "@type": "City", name: "Brisbane, Australia" },
  sameAs: [site.github],
}

export const website = {
  "@type": "WebSite",
  "@id": id("website"),
  name: site.name,
  url: `${site.url}/`,
  inLanguage: "en-AU",
  publisher: { "@id": vince["@id"] },
}

export async function software(app: CollectionEntry<"apps">["data"]) {
  const release = await latestRelease(app.releases)
  return {
    "@type": "SoftwareApplication",
    "@id": id(app.id),
    name: app.name,
    description: app.summary,
    url: app.url,
    applicationCategory: app.category,
    operatingSystem: app.runsOn.join("; "),
    downloadUrl: `https://github.com/${app.releases}/releases/latest`,
    ...(release && { softwareVersion: release.version }),
    author: { "@id": vince["@id"] },
    offers: { "@type": "Offer", price: 0, priceCurrency: "AUD" },
  }
}

export const blogPost = ({ data }: CollectionEntry<"posts">, path: string) => ({
  "@type": "BlogPosting",
  headline: data.title,
  description: data.description,
  datePublished: data.date.toISOString(),
  url: site.url + path,
  mainEntityOfPage: site.url + path,
  author: { "@id": vince["@id"] },
  isPartOf: { "@id": website["@id"] },
})
