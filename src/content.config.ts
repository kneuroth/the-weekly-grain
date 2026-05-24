import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const articles = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/articles" }),
  schema: z.object({
    slug: z.string(),
    title: z.string(),
    headline: z.string(),
    kicker: z.string().optional(),
    dek: z.string().optional(),
    byline: z.string().default("STAFF REPORTER"),
    date: z.coerce.date(),
    heroImage: z.string().optional(),
    heroCaption: z.string().optional(),
    audio: z.string().optional(),
  }),
});

export const collections = { articles };
