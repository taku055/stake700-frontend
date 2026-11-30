/**
 * Business partners we link to with normal (followed) links: the footer credit and
 * links inside blog posts. Every other external link stays nofollow.
 */
export const GAME_PARTNER = {
  name: "Stratog",
  url: "https://www.stratog.org/en/igaming",
};

const PARTNER_HOSTS = ["stratog.org"];

export function isPartnerUrl(href: string): boolean {
  try {
    const host = new URL(href).hostname.toLowerCase();
    return PARTNER_HOSTS.some((p) => host === p || host.endsWith(`.${p}`));
  } catch {
    return false;
  }
}
