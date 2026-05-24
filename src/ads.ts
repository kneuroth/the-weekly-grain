export type Ad =
  | {
    kind: "image";
    href: string;
    src: string;
    alt: string;
    caption?: string;
    noGrayscale?: boolean;
  }
  | {
    kind: "text";
    href?: string;
    headline: string;
    body: string;
  }
  | {
    kind: "html";
    href?: string;
    html: string;
    maxHeight?: number;
  };

// TODO: replace with real ads / cross-links to your other sites.
export const ADS: Ad[] = [
  // {
  //   kind: "text",
  //   headline: "SUBSCRIBE",
  //   body: "Sunday Edition arrives by carrier pigeon. Three coppers a month. Inquire at the front desk.",
  // },
  // {
  //   kind: "image",
  //   href: "https://example.com",
  //   src: "https://picsum.photos/seed/pickled-eggs/400/300",
  //   alt: "Murphy's Pickled Eggs",
  //   caption: "MURPHY'S PICKLED EGGS — Now in Brine!",
  // },
  // {
  //   kind: "text",
  //   href: "https://example.com",
  //   headline: "WANTED",
  //   body: "Honest typesetters. Apply in person. References required. No drunkards.",
  // },
];
