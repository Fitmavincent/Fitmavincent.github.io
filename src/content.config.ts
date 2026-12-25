import { defineCollection, type SchemaContext } from "astro:content"
import { file, glob } from "astro/loaders"
import { z } from "astro/zod"

const colour = z.string().regex(/^#[0-9a-f]{6}$/i, "Use a six-digit hex colour")
const link = z.url({ protocol: /^https$/ })
const bandColours = z.strictObject({
  ground: colour,
  ink: colour,
  accent: colour,
})

const apps = defineCollection({
  loader: file("content/apps.yaml"),
  schema: ({ image }: SchemaContext) =>
    z.strictObject({
      id: z.string(),
      name: z.string(),
      url: link,
      /** The app's own headline. */
      slogan: z.string(),
      /** One short sentence, shown under each post. */
      summary: z.string(),
      icon: image(),
      /** A schema.org application category, for search engines. */
      category: z.string(),
      /** The public GitHub repository that holds the downloads. */
      releases: z.string().regex(/^[\w.-]+\/[\w.-]+$/, "Use owner/repository"),
      /** Shown on the shelf ticket: a big word, then the rest. */
      price: z.tuple([z.string(), z.string()]),
      runsOn: z.array(z.string()).min(1),
      box: z.strictObject({
        shape: z.enum(["wide", "square", "tall"]),
        colour,
        side: colour,
        button: colour,
        // Worked out from the three above when left out.
        text: colour.optional(),
        buttonSide: colour.optional(),
        buttonText: colour.optional(),
      }),
      /** A working demo from src/components/demos, or a screenshot. */
      window: z.union([
        z.strictObject({
          demo: z.enum(["knotty-map", "move-my-app", "worklog-solo"]),
        }),
        z.strictObject({ screenshot: image(), alt: z.string().min(1) }),
      ]),
      /** The full-width colour band further down. Optional. */
      band: z
        .strictObject({
          heading: z.string(),
          lead: z.string(),
          text: z.string().optional(),
          figure: z
            .strictObject({ value: z.string(), text: z.string() })
            .optional(),
          steps: z
            .strictObject({
              look: z.enum(["columns", "rows"]),
              items: z.array(z.tuple([z.string(), z.string()])).min(1),
            })
            .optional(),
          after: z.string().optional(),
          link: z.string(),
          art: z.union([
            z.literal("knotty-map-themes"),
            z.strictObject({
              light: image(),
              dark: image().optional(),
              alt: z.string().min(1),
              side: z.enum(["left", "right"]),
            }),
          ]),
          colours: z
            .strictObject({ light: bandColours, dark: bandColours.optional() })
            .optional(),
        })
        .refine(
          band => band.colours || band.art === "knotty-map-themes",
          "A band with a picture needs colours sampled from its edge",
        )
        .optional(),
    }),
})

const smallerThings = defineCollection({
  loader: file("content/smaller-things.yaml"),
  schema: z.strictObject({
    id: z.string(),
    name: z.string(),
    url: link,
    text: z.string(),
    bitsLabel: z.string(),
    bits: z.array(z.string()).min(1),
    link: z.strictObject({ text: z.string(), url: link }),
    colour,
    nightColour: colour.optional(),
    inFooter: z.boolean().default(false),
  }),
})

const posts = defineCollection({
  loader: glob({ base: "content/blog", pattern: "*/index.md" }),
  schema: ({ image }: SchemaContext) =>
    z
      .strictObject({
        title: z.string().trim(),
        /** Brisbane time, "2022-01-24 23:23:20". */
        date: z
          .string()
          .regex(/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/)
          .transform(date => new Date(`${date.replace(" ", "T")}+10:00`)),
        description: z.string().trim().min(1),
        cover: image().optional(),
        coverAlt: z.string().min(1).optional(),
        /** Drafts are never built. */
        draft: z.boolean().default(false),
      })
      .refine(post => !post.cover || post.coverAlt, "A cover needs a coverAlt"),
})

export const collections = { apps, smallerThings, posts }
