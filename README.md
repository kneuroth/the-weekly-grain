# The Weekly Grain

A personal blog styled as a print newspaper. The home page redirects to the latest article; every article renders inside the same newspaper layout — masthead, flanking rails of related coverage and ads, justified body type with a drop cap, hard 1px borders, a warm newsprint background, and no rounded corners anywhere.

> _Best consumed with a grain of salt._

Built with [Astro](https://astro.build), [MDX](https://mdxjs.com), [Tailwind v4](https://tailwindcss.com), and self-hosted [Fontsource](https://fontsource.org) fonts (Playfair Display + Lora). No CDN, no JS framework, no rounded corners.

---

## Commands

| Command          | What it does                                              |
| :--------------- | :-------------------------------------------------------- |
| `pnpm install`   | Install dependencies                                      |
| `pnpm dev`       | Start the dev server at `http://localhost:4321`           |
| `pnpm build`     | Build the static site to `./dist/`                        |
| `pnpm preview`   | Preview the production build locally                      |
| `pnpm new`       | Interactive wizard to draft a new article (see below)     |
| `pnpm astro ...` | Run Astro CLI commands (`astro add`, `astro check`, etc.) |

## Writing an article

Run `pnpm new` and answer the prompts. The wizard explains each field as it asks. The article file is written to `src/content/articles/<slug>.mdx` with the frontmatter filled in and a stub body.

You can also create the `.mdx` file by hand. The schema (enforced by `src/content.config.ts`) is:

| Field         | Type              | Required | What it's for                                                    |
| :------------ | :---------------- | :------- | :--------------------------------------------------------------- |
| `slug`        | string            | yes      | The URL path. Article lives at `/<slug>`.                        |
| `title`       | string            | yes      | Browser tab `<title>`. Keep it concise.                          |
| `headline`    | string            | yes      | The big display headline at the top. Can be longer than `title`. |
| `kicker`      | string            | no       | Small all-caps label above the headline (e.g. "City Affairs").   |
| `dek`         | string            | no       | Italic subheading under the headline.                            |
| `byline`      | string            | no       | Defaults to `STAFF REPORTER`.                                    |
| `date`        | date (YYYY-MM-DD) | yes      | Publish date. Drives volume, issue number, and sort order.       |
| `heroImage`   | string            | no       | URL or `/public` path for the hero image.                        |
| `heroCaption` | string            | no       | Italic caption shown under the hero image.                       |

### MDX components available inside an article

Import these at the top of an article to use them in the body:

```mdx
import RelatedArticle from "../../components/RelatedArticle.astro";

<RelatedArticle slug="some-other-article-slug" />
```

`<RelatedArticle>` renders a boxed "RELATED COVERAGE" callout that interrupts the article flow.

## Adding images to an article

You have two choices: a remote URL (easiest) or your own uploaded file (best if you don't want to depend on someone else's server).

### Option A — paste a URL

Anywhere an image path is accepted (`heroImage`, an inline `<img>`) you can drop in a full URL:

```yaml
heroImage: "https://example.com/path/to/photo.jpg"
```

That's it. No upload, no processing. Caveat: if the remote host goes down or moves the file, your image breaks.

### Option B — upload your own image file

1. Put your image in the `public/` directory (create subfolders if you like — e.g. `public/images/`). Astro serves everything in `public/` as-is.
2. Reference it with an absolute path **without** the word `public`:

```yaml
# In frontmatter — hero image:
heroImage: "/images/pigeon-summit-hero.jpg"
```

```mdx
{/* In the body — inline image with caption: */}
<figure>
  <img src="/images/bagel.jpg" alt="A discarded bagel on the sidewalk" />
  <figcaption>
    Exhibit A: a bagel of contested freshness, discovered Tuesday.
  </figcaption>
</figure>
```

So if the file lives at `public/images/bagel.jpg`, you write `src="/images/bagel.jpg"` — the leading `/` means "site root," and `public` is invisible in URLs.

### Tips

- **Filenames**: lowercase, hyphens, no spaces (`pigeon-summit-hero.jpg`, not `Pigeon Summit Hero.jpg`). Spaces work but are ugly in URLs.
- **Alt text**: always fill in `alt="..."` for screen readers and search. If the image is decorative, `alt=""` is fine.
- **Grayscale**: all images get a grayscale filter by default (newspaper aesthetic). To opt out for a specific image, add `class="no-grayscale"`:
  ```mdx
  <img src="/images/the-comet.jpg" alt="" class="no-grayscale" />
  ```
- **Size**: there's no automatic resizing. If you upload a 4000×3000px photo, the browser will download all of it. Resize/compress images before uploading (any photo editor, or a tool like [squoosh.app](https://squoosh.app)). A hero image around 1200px wide is plenty.
- **Captions**: `<figcaption>` text renders in italic small sans below the figure. Keep it short.

## Adding audio to an article

Each article can optionally have an audio track attached — a spoken version, a soundscape, a song. When present, a small cassette-deck control panel pokes in from the right side of the screen with play, pause, and rewind.

### Frontmatter field

| Field   | Required | What it does                                                                      |
| :------ | :------- | :-------------------------------------------------------------------------------- |
| `audio` | no       | Path or URL to the audio file. The cassette player only renders when this is set. |

```yaml
---
slug: "my-article"
title: "..."
audio: "/audio/my-article.mp3"
---
```

### Where to put audio files

Drop your file in `public/audio/` and reference it with a leading slash (no `public` in the URL):

```
public/audio/my-article.mp3   →   audio: "/audio/my-article.mp3"
```

External URLs work too (`audio: "https://example.com/track.mp3"`).

### Format

Use **mp3** unless you have a reason not to — it plays everywhere. `m4a`, `ogg`, and `wav` also work in most modern browsers but coverage varies.

### Behavior

- Player appears bottom-right and is open by default whenever `audio` is set.
- Click the `─` button to minimize — the deck slides offscreen and a small audio-icon tab stays clipped to the right edge.
- Click the tab to bring the deck back.
- Audio doesn't carry across navigation; each article is its own session.

## Deploying to Netlify

The repo is set up for static deploys to Netlify. Two files do the work:

- **`netlify.toml`** — tells Netlify to run `pnpm build` and publish the `dist/` folder. Pins Node 22 (required by Astro 6).
- **`dist/_redirects`** — generated at build time by a small integration in `astro.config.mjs`. It rewrites `/` → the latest article with a 302, so the home route loads instantly with no JavaScript and no meta-refresh delay. The integration runs every build, so the redirect target always tracks whichever article has the most recent `date`.

### First-time setup

1. Push this repo to GitHub (or GitLab/Bitbucket — Netlify supports all three).
2. On [app.netlify.com](https://app.netlify.com), click **Add new site → Import an existing project**, pick the repo.
3. Netlify auto-detects `netlify.toml` — no further config needed. Click **Deploy**.
4. First build takes ~1 minute. Subsequent pushes auto-deploy.

### Custom domain

Site settings → **Domain management** → add your domain → follow Netlify's DNS instructions. Until you do this, your site lives at `<random-name>.netlify.app`.

### Previewing locally before push

```bash
pnpm build && pnpm preview
```

This runs the production build (including the `_redirects` generation) and serves it. If `/` redirects you straight to the latest article with no flash of redirect-page text, you're good.

## How the layout works

- **Masthead**: paper name (`PAPER_NAME` in `src/config.ts`), tagline, date, volume (Roman numerals, derived from `START_YEAR`), and issue number (sequential across all articles, sorted ascending by date).
- **Body grid (desktop, lg+)**: 3-column grid with left rail, article, right rail. Vertical rules between columns.
- **Body (mobile)**: single column. Rail thumbnails and ads are interspersed between every ~3 paragraphs of the article body, server-rendered by splitting the article HTML on top-level paragraph boundaries.
- **Footer**: paper name, year, "all rights reserved", small print.

## Configuration

- **`src/config.ts`** — `PAPER_NAME`, `TAGLINE`, `START_YEAR`. Edit these to change identity.
- **`src/ads.ts`** — Array of rail ads (text, image, or raw HTML). Seeded with placeholders; replace with your own (cross-links to other sites, fake ads, etc.).
- **`src/styles/global.css`** — Fonts, color tokens (`--color-newsprint`, `--color-ink`), drop cap, global no-rounded-corners reset.

## Project layout

```
src/
  components/
    Masthead.astro          masthead block with date / paper name / vol / issue
    Rail.astro              vertical stack of thumbnails + ads (side="left" | "right")
    ArticleThumbnail.astro  small preview card used inside rails
    RailAd.astro            ad slot used inside rails
    RelatedArticle.astro    inline MDX callout for related coverage
    ArticleHeader.astro     kicker + headline + dek + byline + hero
    Footer.astro
  content/
    articles/*.mdx          articles
  layouts/
    Newspaper.astro         the single newspaper layout
  pages/
    index.astro             redirect to latest article
    [slug].astro            dynamic article route
  styles/
    global.css              fonts, theme tokens, drop cap, resets
  utils/
    newspaper.ts            volume/issue/date helpers, rail interleave, HTML split
  ads.ts
  config.ts
  content.config.ts
scripts/
  new-article.mjs           interactive article wizard (`pnpm new`)
```
