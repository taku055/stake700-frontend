import type { ReactNode } from "react";

export function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col p-6 gap-8">
      <h2 className="text-white text-[32px] font-semibold">{title}</h2>
      {children}
    </div>
  );
}

export function Section({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      {title && <h3 className="text-white text-[24px] font-semibold">{title}</h3>}
      {children}
    </div>
  );
}

export function Text({ children }: { children: ReactNode }) {
  return <p className="text-white text-[16px] leading-[24px]">{children}</p>;
}

export function Code({ children }: { children: string }) {
  return (
    <pre
      dir="ltr"
      className="bg-[var(--background)] rounded-lg p-4 overflow-x-auto text-white text-[14px] leading-[22px] font-mono whitespace-pre"
    >
      {children}
    </pre>
  );
}

export const inputClass =
  "w-full h-10 px-3 rounded bg-[var(--background)] border border-[#FFFFFF14] text-white text-[14px] font-mono outline-none focus:border-[var(--green-color)]";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-white/70 text-[14px] font-medium">{label}</span>
      {children}
    </label>
  );
}
