import type { CatalogCategory } from "./catalog";

/**
 * Slot theme pages (/casino/olympus-slots, /casino/bonanza-slots, …): every slot whose name
 * contains one of the theme's words, so searches like "olympus slots" or "bonanza slots" land on
 * a real, server-rendered list of those games. Not shown in the category rail; linked from the
 * SEO link blocks and listed in the sitemap. Must stay free of browser APIs.
 */
export type SlotTheme = {
  slug: string;
  /** Words matched against game names, "|" = any of them (sent as the API keyword) */
  keyword: string;
  /** Title in the CasinoPage namespace */
  titleKey: string;
};

export const SLOT_THEMES: SlotTheme[] = [
  { slug: "olympus-slots", keyword: "olympus|zeus", titleKey: "theme_olympus" },
  { slug: "bonanza-slots", keyword: "bonanza", titleKey: "theme_bonanza" },
  { slug: "candy-slots", keyword: "sweet|candy|sugar", titleKey: "theme_candy" },
  { slug: "egypt-slots", keyword: "egypt|cleopatra|pharaoh", titleKey: "theme_egypt" },
  { slug: "dragon-slots", keyword: "dragon", titleKey: "theme_dragon" },
  { slug: "gold-slots", keyword: "gold", titleKey: "theme_gold" },
  { slug: "lucky-slots", keyword: "lucky|fortune", titleKey: "theme_lucky" },
  { slug: "joker-slots", keyword: "joker", titleKey: "theme_joker" },
  { slug: "gem-slots", keyword: "diamond|gems|jewel", titleKey: "theme_gems" },
  { slug: "fishing-slots", keyword: "bass|fish", titleKey: "theme_fishing" },
  { slug: "aztec-slots", keyword: "aztec|maya|inca", titleKey: "theme_aztec" },
  { slug: "christmas-slots", keyword: "christmas|santa|xmas", titleKey: "theme_christmas" },
  { slug: "buffalo-slots", keyword: "buffalo|bison", titleKey: "theme_buffalo" },
];

export function getTheme(slug: string): SlotTheme | undefined {
  return SLOT_THEMES.find((t) => t.slug === slug);
}

/** A theme as a catalogue entry, so the casino category page can render it. */
export function themeCategory(theme: SlotTheme): CatalogCategory {
  return {
    slug: theme.slug,
    section: "casino",
    category: "",
    isCustom: false,
    gameType: "SLOT",
    titleKey: theme.titleKey,
    icon: "/images/sidebar/casino.webp",
    keyword: theme.keyword,
  };
}

/** Themes whose words appear in a game's name (for "more like this" links on game pages). */
export function themesForGame(name: string): SlotTheme[] {
  const lower = name.toLowerCase();
  return SLOT_THEMES.filter((t) => t.keyword.split("|").some((w) => lower.includes(w)));
}
