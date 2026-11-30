import { useEffect, useState } from "react";
import { useTranslations } from "@/context/I18nContext";
import { capitalize } from "@/helpers/capitalize";
import { sha256Hex } from "../fair";
import { Field, Page, Section, Text, inputClass } from "../ui";

const STEPS = ["unhash_step_1", "unhash_step_2", "unhash_step_3", "unhash_step_4"];

export default function UnhashServerSeed() {
  const t = useTranslations("ProvablyFair");
  const site = { site: capitalize(process.env.NEXT_PUBLIC_SITE_NAME ?? "") };
  const [serverSeed, setServerSeed] = useState("");
  const [expectedHash, setExpectedHash] = useState("");
  const [hash, setHash] = useState("");

  useEffect(() => {
    let active = true;
    const seed = serverSeed.trim();
    if (!seed) {
      setHash("");
      return;
    }
    sha256Hex(seed).then((h) => active && setHash(h));
    return () => {
      active = false;
    };
  }, [serverSeed]);

  const expected = expectedHash.trim().toLowerCase();
  const matches = hash && expected ? hash === expected : null;

  return (
    <Page title={t("Unhash Server Seed")}>
      <Text>{t("unhash_intro", site)}</Text>

      <Section title={t("unhash_reveal_title")}>
        <Text>{t("unhash_reveal_desc")}</Text>
        <ol className="flex flex-col gap-2 ms-6 list-decimal text-white text-[16px] leading-[24px]">
          {STEPS.map((key) => (
            <li key={key}>{t(key)}</li>
          ))}
        </ol>
      </Section>

      <Section title={t("unhash_tool_title")}>
        <div className="flex flex-col gap-4 bg-[var(--background)]/40 rounded-lg p-4">
          <Field label={t("Server Seed")}>
            <input className={inputClass} value={serverSeed} onChange={(e) => setServerSeed(e.target.value)} />
          </Field>
          <Field label={t("unhash_expected_label")}>
            <input className={inputClass} value={expectedHash} onChange={(e) => setExpectedHash(e.target.value)} />
          </Field>
          <Field label={t("SHA-256 Hash")}>
            <div className={`${inputClass} flex items-center overflow-x-auto whitespace-nowrap text-white/80`}>
              {hash || t("unhash_empty")}
            </div>
          </Field>
          {matches !== null && (
            <p className={`text-[14px] font-medium ${matches ? "text-[var(--green-color)]" : "text-red-400"}`}>
              {matches ? t("unhash_match") : t("unhash_no_match")}
            </p>
          )}
        </div>
      </Section>
    </Page>
  );
}
