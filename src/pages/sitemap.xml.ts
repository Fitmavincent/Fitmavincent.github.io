import { site } from "../data/site"
import { getPosts } from "../lib/content"
import { isoDate } from "../lib/dates"
import { xml } from "../lib/xml"

export async function GET() {
  const posts = (await getPosts()).map(
    ({ id, data }) =>
      `<url><loc>${site.url}/${id}/</loc><lastmod>${isoDate(data.date)}</lastmod></url>`,
  )
  return xml(
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>${site.url}/</loc></url>
${posts.join("\n")}
</urlset>`,
  )
}
