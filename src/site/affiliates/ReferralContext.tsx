"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { apiGetReferralSummary, type tReferralSummary } from "@/api/referral/apiReferral";
import { userState } from "@/state/userState";
import { currencyState } from "@/state/currencyState";
import { localeState } from "@/state/localeState";
import { LOCALE_HREFLANG, isLocale } from "@/config/i18n";

type ReferralCtx = {
  summary: tReferralSummary | null;
  loading: boolean;
  failed: boolean;
  currency: string;
  reload: () => Promise<void>;
};

const Ctx = createContext<ReferralCtx>({
  summary: null,
  loading: false,
  failed: false,
  currency: "USD",
  reload: async () => {},
});

/** Loads the logged-in player's referral summary once for every affiliate tab. */
export function ReferralProvider({ children }: { children: ReactNode }) {
  const userId = userState.value?.id;
  const currency = currencyState.value?.unit || "USD";
  const [summary, setSummary] = useState<tReferralSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const reload = useCallback(async () => {
    if (!userId) {
      setSummary(null);
      return;
    }
    setLoading(true);
    try {
      setSummary(await apiGetReferralSummary(currency));
      setFailed(false);
    } catch (ex) {
      console.error(ex);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [userId, currency]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const value = useMemo(
    () => ({ summary, loading, failed, currency, reload }),
    [summary, loading, failed, currency, reload],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useReferral = () => useContext(Ctx);

function intlLocale() {
  const lang = localeState.value;
  return isLocale(lang) ? LOCALE_HREFLANG[lang] : "en";
}

/** -12.5 → "-$12.50" in the page's language. */
export function formatMoney(value: number, currency = "USD") {
  try {
    return new Intl.NumberFormat(intlLocale(), {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${value < 0 ? "-" : ""}$${Math.abs(value).toFixed(2)}`;
  }
}

/** 202611 → "November 2026" in the page's language (months are UTC). */
export function formatMonth(yearMonth: number) {
  const date = new Date(Date.UTC(Math.floor(yearMonth / 100), (yearMonth % 100) - 1, 1));
  try {
    return new Intl.DateTimeFormat(intlLocale(), { month: "long", year: "numeric", timeZone: "UTC" }).format(date);
  } catch {
    return `${yearMonth % 100}/${Math.floor(yearMonth / 100)}`;
  }
}

export function formatDate(value: string) {
  try {
    return new Intl.DateTimeFormat(intlLocale(), { day: "numeric", month: "short", year: "numeric" }).format(
      new Date(value),
    );
  } catch {
    return value.slice(0, 10);
  }
}

/** This month and the ones before it, newest first (202611, 202610, …). */
export function recentMonths(count = 12) {
  const now = new Date();
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    return d.getUTCFullYear() * 100 + d.getUTCMonth() + 1;
  });
}
