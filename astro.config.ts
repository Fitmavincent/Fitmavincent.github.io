import { satteri } from "@astrojs/markdown-satteri"
import { defineConfig, fontProviders } from "astro/config"
import { postPlugins } from "./src/lib/markdown.ts"

const fontFile = (name: string) => `./src/assets/fonts/${name}.woff2`

export default defineConfig({
  site: "https://fitmavincent.dev",
  trailingSlash: "always",
  // GitHub Pages can skip folders that start with an underscore, so not "_astro".
  build: { assets: "assets", inlineStylesheets: "always" },
  // The default ("jsx") removes line breaks between inline elements, which joins words.
  compressHTML: true,
  devToolbar: { enabled: false },
  markdown: {
    processor: satteri({
      ...postPlugins,
      // Curly quotes, but leave "..." and "--" as they were typed.
      features: { smartPunctuation: { dashes: false, ellipses: false } },
    }),
    // Colours come from the custom properties in src/styles/post.css.
    shikiConfig: { theme: "css-variables" },
  },
  // Astro adds a metric-adjusted fallback for each family, so text doesn't jump.
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Gabarito",
      cssVariable: "--font-gabarito",
      options: {
        variants: [
          { src: [fontFile("gabarito-800")], weight: 800, style: "normal" },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: "Atkinson Hyperlegible Next",
      cssVariable: "--font-atkinson",
      options: {
        variants: [
          {
            src: [fontFile("atkinson-next-400-700")],
            weight: "400 700",
            style: "normal",
          },
          {
            src: [fontFile("atkinson-next-700-italic")],
            weight: 700,
            style: "italic",
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: "Atkinson Hyperlegible Mono",
      cssVariable: "--font-atkinson-mono",
      fallbacks: ["ui-monospace", "Menlo", "Consolas", "monospace"],
      options: {
        variants: [
          {
            src: [fontFile("atkinson-mono-400")],
            weight: 400,
            style: "normal",
          },
        ],
      },
    },
  ],
})
