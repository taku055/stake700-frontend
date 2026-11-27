import { instance } from "../instance";

/** Rate a new account earns until an admin changes it (shown to guests). */
export const REFERRAL_DEFAULT_RATE = 10;

export type tCommissionStatus = "AVAILABLE" | "PENDING" | "PAID" | "FORFEITED";

export type tReferralMonth = {
  yearMonth: number;
  currency: string;
  /** Invited players' real-money bets minus wins that month (can be negative). */
  ggr: number;
  rate: number;
  amount: number;
  players: number;
  status: tCommissionStatus;
  withdrawId: number | null;
};

/** 0 waiting for approval, 1 approved, 2 rejected, 3 canceled */
export type tReferralRequest = {
  id: number;
  amount: number;
  currency: string;
  status: number;
  note: string | null;
  createdAt: string;
  decidedAt: string | null;
};

export type tReferralSummary = {
  rate: number;
  referCode: string;
  currency: string;
  invited: number;
  currentMonth: { yearMonth: number; ggr: number; players: number; estimate: number; closesAt: string };
  available: number;
  pending: number;
  paid: number;
  minWithdraw: number;
  canWithdraw: boolean;
  months: tReferralMonth[];
  requests: tReferralRequest[];
};

export type tReferralPlayer = {
  id: string;
  userName: string;
  joinedAt: string;
  wagered: number;
  won: number;
  ggr: number;
};

export const apiGetReferralSummary = async (currency: string) => {
  const res = await instance.get<tReferralSummary>(`/referral/summary?currency=${encodeURIComponent(currency)}`);
  return res.data;
};

export const apiGetReferralPlayers = async (param: {
  month: number;
  currency: string;
  offset: number;
  length: number;
}) => {
  const q = new URLSearchParams({
    month: String(param.month),
    currency: param.currency,
    offset: String(param.offset),
    length: String(param.length),
  });
  const res = await instance.get<{ total: number; data: tReferralPlayer[] }>(`/referral/players?${q}`);
  return res.data;
};

export const apiRequestReferralWithdraw = async (currency: string) => {
  const res = await instance.post<tReferralRequest>(`/referral/withdraw`, { currency });
  return res.data;
};
