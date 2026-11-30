import { useTranslations } from "@/context/I18nContext";
import { Code, Page, Section, Text } from "../ui";

const BYTES_TO_FLOATS = `function generateFloats({ serverSeed, clientSeed, nonce, cursor, count }) {
  const rng = byteGenerator({ serverSeed, clientSeed, nonce, cursor });
  const bytes = [];

  while (bytes.length < count * 4) {
    bytes.push(rng.next().value);
  }

  // Every 4 bytes become one float in [0, 1)
  return chunk(bytes, 4).map((bytesChunk) =>
    bytesChunk.reduce((result, value, i) => {
      const divider = 256 ** (i + 1);
      return result + value / divider;
    }, 0)
  );
}`;

const EXAMPLE = `(241 / 256^1) + (42 / 256^2) + (156 / 256^3) + (7 / 256^4)
= 0.94140625 + 0.00064087 + 0.00000930 + 0.00000000
= 0.94205642`;

const SHUFFLE = `function shuffle(floats, size) {
  const remaining = [...Array(size).keys()];
  return floats.map((float) =>
    remaining.splice(Math.floor(float * remaining.length), 1)[0]
  );
}`;

export default function Conversions() {
  const t = useTranslations("ProvablyFair");

  return (
    <Page title={t("Conversions")}>
      <Section title={t("conv_bytes_title")}>
        <Text>{t("conv_bytes_desc")}</Text>
        <Code>{BYTES_TO_FLOATS}</Code>
        <Text>{t("conv_example_label")}</Text>
        <Code>{EXAMPLE}</Code>
      </Section>

      <Section title={t("conv_events_title")}>
        <Text>{t("conv_events_desc")}</Text>
        <Code>{"const pocket = Math.floor(float * 37); // 0 - 36"}</Code>
      </Section>

      <Section title={t("conv_shuffle_title")}>
        <Text>{t("conv_shuffle_desc")}</Text>
        <Code>{SHUFFLE}</Code>
      </Section>
    </Page>
  );
}
