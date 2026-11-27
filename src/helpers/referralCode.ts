/**
 * Remembers the referral code from a ?ref= link for 30 days, so a visitor who signs up later
 * (after browsing away or coming back another day) is still linked to the person who invited them.
 * The first link wins: a later ?ref= from someone else doesn't take over an existing one.
 */
const KEY = "referral_code";
const TTL_MS = 30 * 24 * 60 * 60 * 1000;
let lastSeen = "";

export function rememberRefCode(code: string | undefined | null) {
  const value = (code || "").trim();
  if (!value || value === lastSeen) return;
  lastSeen = value;
  try {
    if (recallRefCode()) return;
    localStorage.setItem(KEY, JSON.stringify({ code: value, at: Date.now() }));
  } catch {
    // storage blocked: the code still travels in the URL
  }
}

export function recallRefCode(): string | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const { code, at } = JSON.parse(raw) as { code?: string; at?: number };
    if (!code || !at || Date.now() - at > TTL_MS) {
      localStorage.removeItem(KEY);
      return null;
    }
    return code;
  } catch {
    return null;
  }
}

/** After sign-up the code has done its job. */
export function forgetRefCode() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
