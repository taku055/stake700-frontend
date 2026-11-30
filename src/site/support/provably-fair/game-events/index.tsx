import { useTranslations } from "@/context/I18nContext";
import { capitalize } from "@/helpers/capitalize";
import { Code, Page, Section, Text } from "../ui";

const EVENTS = [
  {
    name: "Dice",
    key: "events_dice_desc",
    code: `// 1 float, 10,001 possible rolls
const roll = Math.floor(float * 10001) / 100; // 0.00 - 100.00`,
  },
  {
    name: "Limbo",
    key: "events_limbo_desc",
    code: `// 1 float, 1% house edge
const floatPoint = (1e8 / (float * 1e8)) * 0.99;
const multiplier = Math.max(Math.floor(floatPoint * 100) / 100, 1);`,
  },
  {
    name: "Roulette",
    key: "events_roulette_desc",
    code: `// 1 float, 37 pockets
const pocket = Math.floor(float * 37); // 0 - 36`,
  },
  {
    name: "Plinko",
    key: "events_plinko_desc",
    code: `// 1 float per row (8 - 16 rows)
const bucket = floats.reduce((sum, float) => sum + Math.floor(float * 2), 0);`,
  },
  {
    name: "Mines",
    key: "events_mines_desc",
    code: `// 24 floats, 25 tiles (numbered 1 - 25)
const mines = shuffle(floats, 25).slice(0, minesCount);`,
  },
  {
    name: "Keno",
    key: "events_keno_desc",
    code: `// 10 floats, 40 squares (numbered 1 - 40)
const drawn = shuffle(floats, 40);`,
  },
];

export default function GameEvents() {
  const t = useTranslations("ProvablyFair");
  const site = { site: capitalize(process.env.NEXT_PUBLIC_SITE_NAME ?? "") };

  return (
    <Page title={t("Game Events")}>
      <Text>{t("events_intro", site)}</Text>
      {EVENTS.map((event) => (
        <Section key={event.name} title={event.name}>
          <Text>{t(event.key)}</Text>
          <Code>{event.code}</Code>
        </Section>
      ))}
    </Page>
  );
}
