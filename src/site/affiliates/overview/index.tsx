"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, Check, Coins, Copy, Link2, Share2, TrendingUp, Users, Wallet } from "lucide-react";
import { useTranslations } from "@/context/I18nContext";
import { useLocation } from "@/router";
import { userState } from "@/state/userState";
import { loginOpenedState } from "@/state/loginOpenedState";
import { registerOpenedState } from "@/state/registerOpenedState";
import { REFERRAL_DEFAULT_RATE } from "@/api/referral/apiReferral";
import { formatMoney, useReferral } from "../ReferralContext";

function Stat({ icon, label, value, onClick }: { icon: ReactNode; label: string; value: string; onClick?: () => void }) {
  const body = (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/5 text-[#ffd36b]">{icon}</span>
      <span className="min-w-0">
        <span className="block text-[12px] text-white/55">{label}</span>
        <span className="block truncate text-[18px] font-extrabold text-white">{value}</span>
      </span>
    </>
  );
  const cls = "flex items-center gap-3 rounded-2xl border border-white/5 bg-[#0f212e] p-3.5 text-start";
  return onClick ? (
    <button type="button" onClick={onClick} className={`${cls} transition-colors hover:border-[#f3b52d]/40`}>
      {body}
    </button>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export default function Overview() {
  const t = useTranslations("Referral");
  const location = useLocation();
  const user = userState.value;
  const { summary, currency } = useReferral();
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);

  const referCode = summary?.referCode ?? user?.referCode;
  const rate = summary?.rate ?? REFERRAL_DEFAULT_RATE;
  const isAgent = !!user?.isAgent;

  useEffect(() => {
    setLink(referCode ? `${window.location.origin}/?ref=${encodeURIComponent(referCode)}` : "");
  }, [referCode]);

  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard blocked: the link is still selectable in the box
    }
  };

  const steps = [
    { icon: <Share2 size={18} />, title: t("step1_title"), text: referCode ? t("step1_text", { code: referCode }) : t("step1_text_guest") },
    { icon: <TrendingUp size={18} />, title: t("step2_title"), text: t("step2_text") },
    { icon: <Coins size={18} />, title: t("step3_title"), text: t("step3_text", { rate: String(rate) }) },
  ];
  const rules = [t("rule_cash"), t("rule_losing"), t("rule_monthly"), t("rule_approval"), t("rule_lifetime")];

  return (
    <div className="flex flex-col gap-5">
      <section className="relative overflow-hidden rounded-3xl border border-[#f3b52d]/25 bg-[radial-gradient(120%_120%_at_100%_0%,rgba(243,181,45,0.18),transparent_55%),radial-gradient(90%_90%_at_0%_100%,rgba(61,220,151,0.10),transparent_60%),#0f212e] p-5 md:p-8">
        <p className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-[#ffd36b]">{t("hero_kicker")}</p>
        <h2 className="mt-2 max-w-[640px] text-[26px] font-black leading-tight text-white md:text-[34px]">
          {t("hero_title", { rate: String(rate) })}
        </h2>
        <p className="mt-3 max-w-[620px] text-[15px] leading-relaxed text-white/70">{t("hero_sub", { rate: String(rate) })}</p>

        {isAgent ? (
          <p className="mt-5 rounded-xl bg-white/5 px-4 py-3 text-[13px] text-white/70">{t("agent_note")}</p>
        ) : user?.id ? (
          <div className="mt-6 max-w-[640px]">
            <label htmlFor="referral-link" className="text-[13px] font-bold text-white/80">
              <Link2 size={14} className="me-1.5 inline" />
              {t("your_link")}
            </label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                id="referral-link"
                readOnly
                dir="ltr"
                value={link}
                onFocus={(e) => e.currentTarget.select()}
                className="h-12 min-w-0 flex-1 rounded-xl border border-white/10 bg-[#0b1822] px-4 font-mono text-[14px] text-white outline-none focus:border-[#f3b52d]/60"
              />
              <button
                type="button"
                onClick={copy}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#ffd36b,#f3b52d)] px-5 text-[14px] font-extrabold text-[#1d1403] transition-[filter] hover:brightness-105"
              >
                {copied ? <Check size={17} strokeWidth={3} /> : <Copy size={17} />}
                {copied ? t("copied") : t("copy")}
              </button>
            </div>
            <p className="mt-2 text-[12px] text-white/50">{t("share_hint")}</p>
          </div>
        ) : (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => (registerOpenedState.value = true)}
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-[linear-gradient(135deg,#ffd36b,#f3b52d)] px-6 text-[15px] font-extrabold text-[#1d1403]"
            >
              {t("register")}
              <ArrowRight size={17} className="rtl:-scale-x-100" />
            </button>
            <button
              type="button"
              onClick={() => (loginOpenedState.value = true)}
              className="inline-flex h-12 items-center rounded-xl border border-white/15 px-6 text-[15px] font-bold text-white hover:bg-white/5"
            >
              {t("login")}
            </button>
            <span className="text-[13px] text-white/55">{t("login_to_get_link")}</span>
          </div>
        )}
      </section>

      {summary && !isAgent ? (
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat
            icon={<Users size={18} />}
            label={t("stat_invited")}
            value={String(summary.invited)}
            onClick={() => location.route("/affiliate/players", true)}
          />
          <Stat
            icon={<TrendingUp size={18} />}
            label={t("stat_month_ggr")}
            value={formatMoney(summary.currentMonth.ggr, currency)}
          />
          <Stat
            icon={<Coins size={18} />}
            label={t("stat_estimate")}
            value={formatMoney(summary.currentMonth.estimate, currency)}
          />
          <Stat
            icon={<Wallet size={18} />}
            label={t("stat_available")}
            value={formatMoney(summary.available, currency)}
            onClick={() => location.route("/affiliate/commission", true)}
          />
        </section>
      ) : null}

      <section className="rounded-3xl border border-white/5 bg-[#0f212e] p-5 md:p-6">
        <h3 className="text-[18px] font-extrabold text-white">{t("how_title")}</h3>
        <ol className="mt-4 grid gap-3 md:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title} className="rounded-2xl bg-white/[0.03] p-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f3b52d]/15 text-[#ffd36b]">
                  {step.icon}
                </span>
                <span className="text-[12px] font-extrabold text-white/40">{i + 1}</span>
              </div>
              <p className="mt-3 text-[15px] font-extrabold text-white">{step.title}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-white/65">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="rounded-3xl border border-white/5 bg-[#0f212e] p-5 md:p-6">
        <h3 className="text-[18px] font-extrabold text-white">{t("rules_title")}</h3>
        <ul className="mt-3 flex flex-col gap-2.5">
          {rules.map((rule) => (
            <li key={rule} className="flex items-start gap-2.5 text-[14px] leading-relaxed text-white/70">
              <Check size={16} strokeWidth={3} className="mt-0.5 shrink-0 text-[#3ddc97]" />
              {rule}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
