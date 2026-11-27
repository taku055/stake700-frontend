"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2, UserPlus } from "lucide-react";
import { useTranslations } from "@/context/I18nContext";
import { apiGetReferralPlayers, type tReferralPlayer } from "@/api/referral/apiReferral";
import { formatDate, formatMoney, formatMonth, recentMonths, useReferral } from "../ReferralContext";

const PAGE_SIZE = 20;

function Tile({ label, value, tone, hint }: { label: string; value: string; tone?: "pos" | "neg"; hint?: string }) {
  return (
    <div className="rounded-2xl border border-white/5 bg-[#0f212e] p-4">
      <p className="text-[12px] text-white/55">{label}</p>
      <p
        className={`mt-1 text-[20px] font-extrabold ${
          tone === "neg" ? "text-[#ff7b8a]" : tone === "pos" ? "text-[#3ddc97]" : "text-white"
        }`}
      >
        {value}
      </p>
      {hint ? <p className="mt-0.5 text-[11px] text-white/40">{hint}</p> : null}
    </div>
  );
}

export default function Players() {
  const t = useTranslations("Referral");
  const { summary, currency } = useReferral();
  const months = useMemo(() => recentMonths(12), []);
  const [month, setMonth] = useState(months[0]);
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<tReferralPlayer[] | null>(null);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    apiGetReferralPlayers({ month, currency, offset: (page - 1) * PAGE_SIZE, length: PAGE_SIZE })
      .then((res) => {
        if (cancelled) return;
        setRows(res.data);
        setTotal(res.total);
        setFailed(false);
      })
      .catch(() => !cancelled && setFailed(true))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [month, currency, page]);

  const isCurrent = month === months[0];
  const closed = summary?.months.find((m) => m.yearMonth === month);
  const monthGgr = isCurrent ? summary?.currentMonth.ggr ?? 0 : closed?.ggr ?? 0;
  const monthPlayers = isCurrent ? summary?.currentMonth.players ?? 0 : closed?.players ?? 0;
  const monthCommission = isCurrent ? summary?.currentMonth.estimate ?? 0 : closed?.amount ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-extrabold text-white">{t("players_title")}</h2>
          <p className="text-[13px] text-white/55">{t("ggr_hint")}</p>
        </div>
        <label className="flex items-center gap-2 text-[13px] text-white/60">
          {t("month")}
          <select
            value={month}
            onChange={(e) => {
              setPage(1);
              setMonth(Number(e.target.value));
            }}
            className="h-10 rounded-xl border border-white/10 bg-[#0f212e] px-3 text-[14px] font-semibold text-white outline-none focus:border-[#f3b52d]/60"
          >
            {months.map((m, i) => (
              <option key={m} value={m}>
                {formatMonth(m)}
                {i === 0 ? ` (${t("this_month")})` : ""}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Tile
          label={t("month_ggr")}
          value={formatMoney(monthGgr, currency)}
          tone={monthGgr < 0 ? "neg" : undefined}
          hint={monthGgr < 0 ? t("losing_month") : undefined}
        />
        <Tile label={t("month_players")} value={String(monthPlayers)} />
        <Tile
          label={isCurrent ? t("month_estimate") : t("month_commission")}
          value={formatMoney(monthCommission, currency)}
          tone={monthCommission > 0 ? "pos" : undefined}
          hint={summary ? t("at_rate", { rate: String(isCurrent ? summary.rate : closed?.rate ?? summary.rate) }) : undefined}
        />
      </div>

      <div className={`overflow-hidden rounded-2xl border border-white/5 bg-[#0f212e] transition-opacity ${loading ? "opacity-60" : ""}`}>
        {failed ? (
          <p className="p-6 text-center text-[14px] text-white/60">{t("load_error")}</p>
        ) : rows === null ? (
          <div className="flex justify-center p-8 text-white/50">
            <Loader2 className="animate-spin" />
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-8 text-center">
            <UserPlus className="text-white/40" />
            <p className="max-w-[360px] text-[14px] text-white/60">{t("players_empty")}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-[14px]">
              <thead>
                <tr className="text-[12px] uppercase tracking-wide text-white/45">
                  <th className="px-4 py-3 text-start font-bold">{t("col_player")}</th>
                  <th className="px-4 py-3 text-start font-bold">{t("col_joined")}</th>
                  <th className="px-4 py-3 text-end font-bold">{t("col_wagered")}</th>
                  <th className="px-4 py-3 text-end font-bold">{t("col_won")}</th>
                  <th className="px-4 py-3 text-end font-bold">{t("col_ggr")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id} className="border-t border-white/5">
                    <td className="px-4 py-3 font-semibold text-white">{p.userName}</td>
                    <td className="px-4 py-3 text-white/60">{formatDate(p.joinedAt)}</td>
                    <td className="px-4 py-3 text-end tabular-nums text-white/80">{formatMoney(p.wagered, currency)}</td>
                    <td className="px-4 py-3 text-end tabular-nums text-white/80">{formatMoney(p.won, currency)}</td>
                    <td
                      className={`px-4 py-3 text-end font-extrabold tabular-nums ${
                        p.ggr < 0 ? "text-[#ff7b8a]" : p.ggr > 0 ? "text-[#3ddc97]" : "text-white/60"
                      }`}
                    >
                      {formatMoney(p.ggr, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {total > PAGE_SIZE ? (
        <div className="flex items-center justify-end gap-2 text-[13px] text-white/60">
          <button
            type="button"
            aria-label={t("prev_page")}
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 disabled:opacity-30"
          >
            <ChevronLeft size={16} className="rtl:-scale-x-100" />
          </button>
          <span>{t("page_of", { page: String(page), pages: String(pages) })}</span>
          <button
            type="button"
            aria-label={t("next_page")}
            disabled={page >= pages}
            onClick={() => setPage((p) => p + 1)}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 disabled:opacity-30"
          >
            <ChevronRight size={16} className="rtl:-scale-x-100" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
