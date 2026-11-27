"use client";

import { useState } from "react";
import axios from "axios";
import { CalendarClock, CheckCircle2, Clock3, Hourglass, Loader2, Wallet } from "lucide-react";
import { useTranslations } from "@/context/I18nContext";
import { toast } from "@/helpers/toast";
import { apiRequestReferralWithdraw, type tCommissionStatus } from "@/api/referral/apiReferral";
import { formatDate, formatMoney, formatMonth, useReferral } from "../ReferralContext";

const STATUS_TONE: Record<tCommissionStatus, string> = {
  AVAILABLE: "bg-[#3ddc97]/15 text-[#3ddc97]",
  PENDING: "bg-[#f3b52d]/15 text-[#ffd36b]",
  PAID: "bg-[#5ed3ff]/15 text-[#8fe1ff]",
  FORFEITED: "bg-[#ff5d73]/15 text-[#ff8d9c]",
};

const REQUEST_TONE = [
  "bg-[#f3b52d]/15 text-[#ffd36b]",
  "bg-[#3ddc97]/15 text-[#3ddc97]",
  "bg-[#ff5d73]/15 text-[#ff8d9c]",
  "bg-white/10 text-white/70",
];

function Balance({ icon, label, value, strong }: { icon: React.ReactNode; label: string; value: string; strong?: boolean }) {
  return (
    <div
      className={`rounded-2xl border p-4 ${
        strong ? "border-[#3ddc97]/30 bg-[#3ddc97]/[0.06]" : "border-white/5 bg-[#0f212e]"
      }`}
    >
      <p className="flex items-center gap-1.5 text-[12px] text-white/55">
        {icon}
        {label}
      </p>
      <p className={`mt-1 text-[22px] font-black tabular-nums ${strong ? "text-[#3ddc97]" : "text-white"}`}>{value}</p>
    </div>
  );
}

export default function Commission() {
  const t = useTranslations("Referral");
  const { summary, loading, failed, currency, reload } = useReferral();
  const [sending, setSending] = useState(false);

  if (!summary) {
    return (
      <div className="flex justify-center rounded-2xl border border-white/5 bg-[#0f212e] p-10 text-white/55">
        {failed ? <p className="text-[14px]">{t("load_error")}</p> : <Loader2 className="animate-spin" />}
      </div>
    );
  }

  const hasPending = summary.requests.some((r) => r.status === 0);

  const withdraw = async () => {
    if (!summary.canWithdraw || sending) return;
    setSending(true);
    try {
      const request = await apiRequestReferralWithdraw(currency);
      toast.success(t("withdraw_sent", { amount: formatMoney(request.amount, currency) }));
      await reload();
    } catch (ex) {
      const code = axios.isAxiosError(ex) ? (ex.response?.data as { message?: string } | undefined)?.message : "";
      toast.error(
        code === "referral.withdraw.pending"
          ? t("withdraw_pending")
          : code === "referral.withdraw.low"
            ? t("withdraw_min", { amount: formatMoney(summary.minWithdraw, currency) })
            : t("withdraw_failed"),
      );
      await reload();
    } finally {
      setSending(false);
    }
  };

  return (
    <div className={`flex flex-col gap-5 transition-opacity ${loading ? "opacity-70" : ""}`}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Balance strong icon={<Wallet size={14} />} label={t("available")} value={formatMoney(summary.available, currency)} />
        <Balance icon={<Hourglass size={14} />} label={t("pending")} value={formatMoney(summary.pending, currency)} />
        <Balance icon={<CheckCircle2 size={14} />} label={t("paid")} value={formatMoney(summary.paid, currency)} />
      </div>

      <section className="flex flex-col gap-3 rounded-3xl border border-white/5 bg-[#0f212e] p-5 md:flex-row md:items-center md:justify-between">
        <div className="max-w-[560px]">
          <p className="text-[15px] font-extrabold text-white">
            {hasPending
              ? t("withdraw_pending")
              : summary.canWithdraw
                ? t("withdraw_ready", { amount: formatMoney(summary.available, currency) })
                : t("withdraw_min", { amount: formatMoney(summary.minWithdraw, currency) })}
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-white/60">{t("withdraw_hint")}</p>
          <p className="mt-2 flex items-center gap-1.5 text-[12px] text-white/45">
            <CalendarClock size={13} />
            {t("next_close", {
              month: formatMonth(summary.currentMonth.yearMonth),
              date: formatDate(summary.currentMonth.closesAt),
              amount: formatMoney(summary.currentMonth.estimate, currency),
            })}
          </p>
        </div>
        <button
          type="button"
          onClick={withdraw}
          disabled={!summary.canWithdraw || sending}
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#ffd36b,#f3b52d)] px-6 text-[15px] font-extrabold text-[#1d1403] transition-[filter] hover:brightness-105 disabled:cursor-not-allowed disabled:bg-none disabled:bg-white/10 disabled:text-white/40"
        >
          {sending ? <Loader2 size={16} className="animate-spin" /> : null}
          {t("withdraw", { amount: formatMoney(summary.available, currency) })}
        </button>
      </section>

      <section className="overflow-hidden rounded-3xl border border-white/5 bg-[#0f212e]">
        <h3 className="px-5 pt-5 text-[17px] font-extrabold text-white">{t("months_title")}</h3>
        {summary.months.length === 0 ? (
          <p className="px-5 pb-6 pt-2 text-[14px] text-white/55">{t("months_empty")}</p>
        ) : (
          <div className="overflow-x-auto pb-2">
            <table className="mt-3 w-full min-w-[560px] text-[14px]">
              <thead>
                <tr className="text-[12px] uppercase tracking-wide text-white/45">
                  <th className="px-5 py-2.5 text-start font-bold">{t("col_month")}</th>
                  <th className="px-5 py-2.5 text-end font-bold">{t("col_players")}</th>
                  <th className="px-5 py-2.5 text-end font-bold">{t("col_ggr")}</th>
                  <th className="px-5 py-2.5 text-end font-bold">{t("col_rate")}</th>
                  <th className="px-5 py-2.5 text-end font-bold">{t("col_commission")}</th>
                  <th className="px-5 py-2.5 text-start font-bold">{t("col_status")}</th>
                </tr>
              </thead>
              <tbody>
                {summary.months.map((m) => (
                  <tr key={m.yearMonth} className="border-t border-white/5">
                    <td className="px-5 py-3 font-semibold text-white">{formatMonth(m.yearMonth)}</td>
                    <td className="px-5 py-3 text-end text-white/70">{m.players}</td>
                    <td className={`px-5 py-3 text-end tabular-nums ${m.ggr < 0 ? "text-[#ff7b8a]" : "text-white/80"}`}>
                      {formatMoney(m.ggr, currency)}
                    </td>
                    <td className="px-5 py-3 text-end text-white/70">{m.rate}%</td>
                    <td className="px-5 py-3 text-end font-extrabold tabular-nums text-white">{formatMoney(m.amount, currency)}</td>
                    <td className="px-5 py-3">
                      {m.amount > 0 ? (
                        <span className={`rounded-full px-2.5 py-1 text-[12px] font-bold ${STATUS_TONE[m.status]}`}>
                          {t(`status_${m.status}`)}
                        </span>
                      ) : (
                        <span className="text-[12px] text-white/40">{t("nothing_due")}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {summary.requests.length > 0 ? (
        <section className="rounded-3xl border border-white/5 bg-[#0f212e] p-5">
          <h3 className="text-[17px] font-extrabold text-white">{t("requests_title")}</h3>
          <ul className="mt-3 flex flex-col divide-y divide-white/5">
            {summary.requests.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div className="flex items-center gap-3">
                  <Clock3 size={16} className="text-white/35" />
                  <div>
                    <p className="text-[15px] font-extrabold tabular-nums text-white">{formatMoney(r.amount, currency)}</p>
                    <p className="text-[12px] text-white/50">
                      {formatDate(r.createdAt)}
                      {r.note ? ` · ${r.note}` : ""}
                    </p>
                  </div>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[12px] font-bold ${REQUEST_TONE[r.status] ?? REQUEST_TONE[3]}`}>
                  {t(`req_${r.status}`)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
