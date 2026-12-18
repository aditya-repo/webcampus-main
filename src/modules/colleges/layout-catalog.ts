/**
 * Layouts the college website can render today.
 * Keep these ids in sync with webcampus `src/lib/platform/v1/layouts.ts`.
 * Unavailable options stay visible in Branding so the next layout can be wired in
 * without redesigning this screen.
 */

export type LayoutOption = {
  id: string;
  title: string;
  description: string;
  available: boolean;
};

export const LAYOUT_THEMES: LayoutOption[] = [
  {
    id: "classic",
    title: "Institutional Classic",
    description: "The college website layout that is built today.",
    available: true,
  },
  {
    id: "modern",
    title: "Academic Modern",
    description: "Contemporary design with rich visuals.",
    available: false,
  },
  {
    id: "research",
    title: "Research Focused",
    description: "Ideal for research institutions.",
    available: false,
  },
  {
    id: "minimal",
    title: "Minimal Academic",
    description: "Clean and minimal design.",
    available: false,
  },
];

export const HEADER_LAYOUTS: LayoutOption[] = [
  {
    id: "standard",
    title: "Standard",
    description: "Logo left, navigation across the bar",
    available: true,
  },
  {
    id: "centered",
    title: "Centered",
    description: "Logo and menu centered",
    available: false,
  },
  {
    id: "split",
    title: "Split",
    description: "Logo left, actions right",
    available: false,
  },
  {
    id: "minimal",
    title: "Minimal",
    description: "Clean and compact",
    available: false,
  },
];

export const FOOTER_LAYOUTS: LayoutOption[] = [
  {
    id: "simplified",
    title: "Simplified",
    description: "Essential links and info",
    available: false,
  },
  {
    id: "standard",
    title: "Standard",
    description: "Multi-column with links",
    available: false,
  },
  {
    id: "extended",
    title: "Extended",
    description: "Links, social media, and map",
    available: true,
  },
  {
    id: "minimal",
    title: "Minimal",
    description: "Clean and compact",
    available: false,
  },
];

/** Homepage top section: the carousel alone, or the carousel with notices beside it. */
export const HERO_LAYOUTS: LayoutOption[] = [
  {
    id: "full-width",
    title: "Full-width carousel",
    description: "Carousel across the page; notices in the row below",
    available: true,
  },
  {
    id: "split-notices",
    title: "Carousel + notices",
    description: "Carousel on the left, Latest Notices panel on the right",
    available: true,
  },
];

export function pickAvailable(
  options: LayoutOption[],
  current: string | undefined,
  fallback: string,
) {
  if (current && options.some((option) => option.id === current && option.available)) {
    return current;
  }
  return options.find((option) => option.available)?.id ?? fallback;
}
