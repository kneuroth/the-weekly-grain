#!/usr/bin/env node
// Interactive prompt for drafting a new article.
// Usage: pnpm new

import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { writeFile, access } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ARTICLES_DIR = join(__dirname, "..", "src", "content", "articles");

const rl = createInterface({ input: stdin, output: stdout });

async function ask(question, { required = false, def = "" } = {}) {
  const suffix = def ? ` [${def}]` : required ? " (required)" : " (optional)";
  while (true) {
    const ans = (await rl.question(`${question}${suffix}\n> `)).trim();
    if (ans) return ans;
    if (def) return def;
    if (!required) return "";
    console.log("  ↳ this one is required, try again.\n");
  }
}

function todayIso() {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function slugify(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function fileExists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

console.log(`
┌─────────────────────────────────────────────┐
│  THE WEEKLY GRAIN — New article wizard      │
└─────────────────────────────────────────────┘
Press Enter to accept a default (shown in [brackets]).
Leave optional fields blank to skip them.
`);

const title = await ask(
  "title — used in the browser tab <title> and as a fallback. Keep concise.",
  { required: true },
);

const defaultSlug = slugify(title);
const slug = await ask(
  "slug — the URL path (lowercase, hyphens, no spaces). The page will live at /<slug>.",
  { def: defaultSlug },
);

const headline = await ask(
  "headline — the big display headline at the top of the page. Can be longer/more dramatic than the title.",
  { def: title },
);

const kicker = await ask(
  'kicker — small label above the headline, usually a section name (e.g. "City Affairs", "Science & Nature"). Shown in all-caps tracking.',
);

const dek = await ask(
  "dek — short italic subheading under the headline. One sentence that teases the article.",
);

const byline = await ask(
  'byline — who wrote it. Rendered as "By <BYLINE>". Defaults to STAFF REPORTER.',
  { def: "STAFF REPORTER" },
);

const date = await ask(
  "date — publish date in YYYY-MM-DD. Drives volume, issue number, and sort order.",
  { def: todayIso() },
);

const heroImage = await ask(
  "heroImage — URL or /public path for the big image at the top. Leave blank for no hero.",
);

const heroCaption = heroImage
  ? await ask(
      "heroCaption — italic caption shown under the hero image. Leave blank for none.",
    )
  : "";

const audio = await ask(
  "audio — path or URL to an audio file (e.g. /audio/read-aloud.mp3). Drop your file in public/audio/ and reference it with a leading slash. Leave blank for no audio.",
);

rl.close();

const target = join(ARTICLES_DIR, `${slug}.mdx`);
if (await fileExists(target)) {
  console.error(`\n✗ ${target} already exists. Aborting (no overwrite).`);
  process.exit(1);
}

const fm = ["---"];
fm.push(`slug: "${slug}"`);
fm.push(`title: "${title.replace(/"/g, '\\"')}"`);
fm.push(`headline: "${headline.replace(/"/g, '\\"')}"`);
if (kicker) fm.push(`kicker: "${kicker.replace(/"/g, '\\"')}"`);
if (dek) fm.push(`dek: "${dek.replace(/"/g, '\\"')}"`);
fm.push(`byline: "${byline.replace(/"/g, '\\"')}"`);
fm.push(`date: ${date}`);
if (heroImage) fm.push(`heroImage: "${heroImage}"`);
if (heroCaption) fm.push(`heroCaption: "${heroCaption.replace(/"/g, '\\"')}"`);
if (audio) fm.push(`audio: "${audio}"`);
fm.push("---");

const body = `
import RelatedArticle from "../../components/RelatedArticle.astro";

Write your article here. The first paragraph gets a drop cap automatically.

Subsequent paragraphs are justified and hyphenated like newspaper body type. Add as many as you like.

{/* Drop in a related-article callout anywhere in the body: */}
{/* <RelatedArticle slug="some-other-article-slug" /> */}

{/* Inline figures with captions: */}
{/* <figure>
  <img src="https://picsum.photos/seed/your-seed/800/500" alt="" />
  <figcaption>Your caption here.</figcaption>
</figure> */}
`;

await writeFile(target, fm.join("\n") + "\n" + body, "utf8");

console.log(`\n✓ Created ${target}`);
console.log(`  View at: http://localhost:4321/${slug}\n`);
