import { useEffect, useState } from "react";
import { useTranslations } from "@/context/I18nContext";
import { capitalize } from "@/helpers/capitalize";
import { FAIR_GAMES, MINES_COUNT, PLINKO_ROWS, calculateResult, sha256Hex, type FairGame } from "../fair";
import { Field, Page, Section, Text, inputClass } from "../ui";

const RESULT_LABEL: Record<FairGame, string> = {
  dice: "calc_result_dice",
  limbo: "calc_result_limbo",
  roulette: "calc_result_roulette",
  plinko: "calc_result_plinko",
  mines: "calc_result_mines",
  keno: "calc_result_keno",
};

export default function Calculation() {
  const t = useTranslations("ProvablyFair");
  const site = { site: capitalize(process.env.NEXT_PUBLIC_SITE_NAME ?? "") };
  const [game, setGame] = useState<FairGame>("dice");
  const [serverSeed, setServerSeed] = useState("");
  const [clientSeed, setClientSeed] = useState("");
  const [nonce, setNonce] = useState("0");
  const [rows, setRows] = useState(16);
  const [mines, setMines] = useState(3);
  const [result, setResult] = useState<{ value: string; hash: string } | null>(null);

  const nonceValue = Number(nonce);
  const nonceValid = nonce.trim() !== "" && Number.isInteger(nonceValue) && nonceValue >= 0;

  useEffect(() => {
    let active = true;
    const server = serverSeed.trim();
    const client = clientSeed.trim();
    if (!server || !client || !nonceValid) {
      setResult(null);
      return;
    }
    Promise.all([
      calculateResult(game, server, client, nonceValue, { rows, mines }),
      sha256Hex(server),
    ]).then(([value, hash]) => active && setResult({ value, hash }));
    return () => {
      active = false;
    };
  }, [game, serverSeed, clientSeed, nonceValue, nonceValid, rows, mines]);

  return (
    <Page title={t("Calculation")}>
      <Text>{t("calc_intro", site)}</Text>

      <Section>
        <div className="flex flex-col gap-4 bg-[var(--background)]/40 rounded-lg p-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label={t("Game")}>
              <select className={inputClass} value={game} onChange={(e) => setGame(e.target.value as FairGame)}>
                {FAIR_GAMES.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </Field>
            {game === "plinko" && (
              <Field label={t("Rows")}>
                <select className={inputClass} value={rows} onChange={(e) => setRows(Number(e.target.value))}>
                  {PLINKO_ROWS.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </Field>
            )}
            {game === "mines" && (
              <Field label={t("Mines")}>
                <select className={inputClass} value={mines} onChange={(e) => setMines(Number(e.target.value))}>
                  {MINES_COUNT.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </Field>
            )}
          </div>
          <Field label={t("Server Seed")}>
            <input className={inputClass} value={serverSeed} onChange={(e) => setServerSeed(e.target.value)} />
          </Field>
          <Field label={t("Client Seed")}>
            <input className={inputClass} value={clientSeed} onChange={(e) => setClientSeed(e.target.value)} />
          </Field>
          <Field label={t("Nonce")}>
            <input
              className={inputClass}
              type="number"
              min={0}
              step={1}
              value={nonce}
              onChange={(e) => setNonce(e.target.value)}
            />
          </Field>
          {!nonceValid && <p className="text-red-400 text-[14px]">{t("calc_nonce_invalid")}</p>}
        </div>
      </Section>

      <Section title={t("Result")}>
        {result ? (
          <div className="flex flex-col gap-4 bg-[var(--background)]/40 rounded-lg p-4">
            <Field label={t(RESULT_LABEL[game])}>
              <div className={`${inputClass} flex items-center text-[16px] font-semibold text-[var(--green-color)]`}>
                {result.value}
              </div>
            </Field>
            <Field label={t("Hashed Server Seed")}>
              <div className={`${inputClass} flex items-center overflow-x-auto whitespace-nowrap text-white/80`}>
                {result.hash}
              </div>
            </Field>
          </div>
        ) : (
          <Text>{t("calc_empty")}</Text>
        )}
      </Section>
    </Page>
  );
}
