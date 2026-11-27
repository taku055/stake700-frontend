"use client";

import { Router, Route, useLocation } from "@/router";
import { Handshake } from "lucide-react";
import { useTranslations } from "@/context/I18nContext";
import { userState } from "@/state/userState";
import NotFound404 from "../not-found";
import Overview from "./overview";
import Players from "./players";
import Commission from "./commission";
import { ReferralProvider } from "./ReferralContext";

const TABS = [
  { key: "tab_overview", path: "/affiliate", match: (p: string) => p === "/affiliate" || p === "/affiliate/" },
  {
    key: "tab_players",
    path: "/affiliate/players",
    match: (p: string) => p.startsWith("/affiliate/players") || p.startsWith("/affiliate/referred-users"),
  },
  { key: "tab_commission", path: "/affiliate/commission", match: (p: string) => p.startsWith("/affiliate/commission") },
];

function ReferralTabs() {
  const t = useTranslations("Referral");
  const location = useLocation();
  return (
    <nav
      aria-label={t("title")}
      className="flex gap-1 overflow-x-auto rounded-2xl bg-[#0f212e] p-1 [scrollbar-width:none]"
    >
      {TABS.map((tab) => {
        const active = tab.match(location.path);
        return (
          <button
            key={tab.key}
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={() => location.route(tab.path, true)}
            className={`h-10 shrink-0 rounded-xl px-4 text-[14px] font-bold transition-colors ${
              active ? "bg-[#2f4553] text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
            }`}
          >
            {t(tab.key)}
          </button>
        );
      })}
    </nav>
  );
}

export default function AffiliatesLayout() {
  const t = useTranslations("Referral");
  const user = userState.value;
  // Agents have their own commission system; guests only see the pitch.
  const fullProgram = !!user?.id && !user.isAgent;

  return (
    <ReferralProvider>
      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-5 px-3 pb-10 pt-6 md:px-0">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#ffd36b,#f3b52d)] text-[#1d1403]">
            <Handshake size={20} strokeWidth={2.4} />
          </span>
          <h1 className="text-[24px] font-extrabold leading-tight text-white">{t("title")}</h1>
        </div>

        {fullProgram ? <ReferralTabs /> : null}

        <Router>
          <Route path="/" component={Overview} />
          <Route path="/players" component={fullProgram ? Players : Overview} />
          <Route path="/referred-users" component={fullProgram ? Players : Overview} />
          <Route path="/commission" component={fullProgram ? Commission : Overview} />
          {/* Old pages that no longer exist */}
          <Route path="/campaigns" component={Overview} />
          <Route path="/faq" component={Overview} />
          <Route path="*" component={NotFound404} />
        </Router>
      </div>
    </ReferralProvider>
  );
}
