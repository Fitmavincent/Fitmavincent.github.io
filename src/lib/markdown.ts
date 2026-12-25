import type { SatteriProcessorOptions } from "@astrojs/markdown-satteri"
import { defineHastPlugin, defineMdastPlugin } from "satteri"

/** The page title is the only h1, so every heading in a post moves down one. */
const shiftHeadings = defineMdastPlugin({
  name: "shift-headings",
  heading(node, ctx) {
    ctx.setField(
      node,
      "depth",
      Math.min(node.depth + 1, 6) as typeof node.depth,
    )
  },
})

/**
 * Lift each picture out of its paragraph and leave a marker in its place.
 * PostBody.astro swaps the marker for a responsive <picture>.
 */
const markPictures = defineHastPlugin({
  name: "mark-pictures",
  element: {
    filter: ["p"],
    visit(node, ctx) {
      const isPicture = (child: (typeof node.children)[number]) =>
        child.type === "element" && child.tagName === "img"
      if (!node.children.some(isPicture)) return

      const parts: Parameters<typeof ctx.replaceNode>[1] = []
      let text: typeof node.children = []
      const endParagraph = () => {
        const blank = text.every(
          child => child.type === "text" && !child.value.trim(),
        )
        if (!blank)
          parts.push({
            type: "element",
            tagName: "p",
            properties: {},
            children: text,
          })
        text = []
      }
      for (const child of node.children) {
        if (child.type !== "element" || child.tagName !== "img") {
          text.push(child)
          continue
        }
        endParagraph()
        parts.push({
          type: "element",
          tagName: "post-picture",
          properties: {
            dataSrc: child.properties["src"],
            dataAlt: child.properties["alt"],
          },
          children: [],
        })
      }
      endParagraph()
      ctx.replaceNode(node, parts)
    },
  },
})

/** Give code blocks a wrapper, so the copy button can sit still while code scrolls. */
const wrapCode = defineHastPlugin({
  name: "wrap-code",
  element: {
    filter: ["pre"],
    visit(node, ctx) {
      ctx.wrapNode(node, {
        type: "element",
        tagName: "div",
        properties: { className: ["code"] },
        children: [],
      })
    },
  },
})

export const postPlugins: SatteriProcessorOptions = {
  mdastPlugins: [shiftHeadings],
  hastPlugins: [markPictures, wrapCode],
}
