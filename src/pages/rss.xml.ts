import { site } from "../data/site"
import { getPosts } from "../lib/content"
import { escapeXml, xml } from "../lib/xml"

export async function GET() {
  const items = (await getPosts()).map(({ id, data }) => {
    const url = `${site.url}/${id}/`
    return `<item>
<title>${escapeXml(data.title)}</title>
<link>${url}</link>
<guid>${url}</guid>
<pubDate>${data.date.toUTCString()}</pubDate>
<description>${escapeXml(data.description)}</description>
</item>`
  })
  return xml(
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>Posts by Vince</title>
<link>${site.url}/</link>
<atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml"/>
<description>${escapeXml(site.oldPosts)}</description>
<language>en-AU</language>
${items.join("\n")}
</channel>
</rss>`,
  )
}
