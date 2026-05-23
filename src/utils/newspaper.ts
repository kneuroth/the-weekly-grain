import type { CollectionEntry } from "astro:content";
import { START_YEAR } from "../config";
import type { Ad } from "../ads";

type Article = CollectionEntry<"articles">;

export function toRoman(n: number): string {
  if (n < 1) return "";
  const map: [number, string][] = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
    [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
    [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
  ];
  let out = "";
  for (const [v, s] of map) {
    while (n >= v) {
      out += s;
      n -= v;
    }
  }
  return out;
}

export function getVolume(date: Date, startYear: number = START_YEAR): string {
  return toRoman(date.getFullYear() - startYear + 1);
}

export function getIssueNumber(slug: string, all: Article[]): string {
  const sorted = [...all].sort(
    (a, b) => a.data.date.getTime() - b.data.date.getTime(),
  );
  const idx = sorted.findIndex((a) => a.data.slug === slug);
  const issue = idx + 1;
  return String(issue).padStart(3, "0");
}

export function formatNewspaperDate(date: Date): string {
  const days = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
  const months = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
  return `${days[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

export function getRailArticles(
  currentSlug: string,
  all: Article[],
): { left: Article[]; right: Article[] } {
  const others = all
    .filter((a) => a.data.slug !== currentSlug)
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
    .slice(0, 6);
  // Left gets the extra when odd; left = first half (most recent), right = rest.
  const leftCount = Math.ceil(others.length / 2);
  return {
    left: others.slice(0, leftCount),
    right: others.slice(leftCount),
  };
}

export type RailItem =
  | { kind: "thumbnail"; article: Article }
  | { kind: "ad"; ad: Ad };

// Interleave thumbnails with ads: roughly one ad every 2 thumbnails.
// `side` shifts the starting offset so left and right rails don't mirror.
export function interleaveRailItems(
  articles: Article[],
  ads: Ad[],
  side: "left" | "right",
): RailItem[] {
  const items: RailItem[] = [];
  const adStart = side === "left" ? 0 : 1;
  let adIdx = 0;
  for (let i = 0; i < articles.length; i++) {
    items.push({ kind: "thumbnail", article: articles[i] });
    if (ads.length > 0 && i % 2 === 1) {
      const ad = ads[(adStart + adIdx) % ads.length];
      items.push({ kind: "ad", ad });
      adIdx++;
    }
  }
  // Tack on one trailing ad if none were inserted (very short rails)
  if (ads.length > 0 && !items.some((it) => it.kind === "ad")) {
    items.push({ kind: "ad", ad: ads[adStart % ads.length] });
  }
  return items;
}

// Split HTML by top-level paragraph boundaries.
// Returns chunks where each chunk contains `paragraphsPerChunk` top-level <p> elements
// (plus any non-<p> elements that sit between them, like asides or figures).
// Inner <p> tags inside nested elements (e.g. an aside's dek) are not counted.
export function splitTopLevelParagraphs(
  html: string,
  paragraphsPerChunk: number = 3,
): string[] {
  const voidElements = new Set([
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
  ]);
  const chunks: string[] = [];
  let i = 0;
  let depth = 0;
  let pCount = 0;
  let chunkStart = 0;

  while (i < html.length) {
    if (html[i] !== "<") {
      i++;
      continue;
    }
    const gt = html.indexOf(">", i);
    if (gt === -1) break;
    const tag = html.slice(i, gt + 1);

    // Skip comments and processing instructions
    if (tag.startsWith("<!--")) {
      const endComment = html.indexOf("-->", i);
      i = endComment === -1 ? html.length : endComment + 3;
      continue;
    }
    if (tag.startsWith("<!") || tag.startsWith("<?")) {
      i = gt + 1;
      continue;
    }

    const isClose = tag.startsWith("</");
    const isSelfClose = tag.endsWith("/>");
    const nameMatch = tag.match(/^<\/?\s*([a-zA-Z][a-zA-Z0-9-]*)/);
    const tagName = nameMatch ? nameMatch[1].toLowerCase() : "";

    if (isClose) {
      // Pre-decrement check: if we're closing the outermost paragraph, count it.
      if (depth === 1 && tagName === "p") {
        pCount++;
        if (pCount % paragraphsPerChunk === 0) {
          const splitPoint = gt + 1;
          chunks.push(html.slice(chunkStart, splitPoint));
          chunkStart = splitPoint;
        }
      }
      depth = Math.max(0, depth - 1);
    } else if (!isSelfClose && !voidElements.has(tagName)) {
      depth++;
    }

    i = gt + 1;
  }

  if (chunkStart < html.length) {
    chunks.push(html.slice(chunkStart));
  }
  return chunks;
}

// Stable hash → fake page number for "Continued on page A_" flavor text.
export function fakePageNumber(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  const n = (Math.abs(h) % 18) + 2;
  return `A${n}`;
}
