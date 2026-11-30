import { useTranslations } from "@/context/I18nContext";
import { capitalize } from "@/helpers/capitalize";
import { Code, Page, Section, Text } from "../ui";

const BYTE_GENERATOR = `function* byteGenerator({ serverSeed, clientSeed, nonce, cursor }) {
  // Start at the round that contains the cursor position
  let currentRound = Math.floor(cursor / 32);
  let currentRoundCursor = cursor - currentRound * 32;

  while (true) {
    const hmac = createHmac("sha256", serverSeed);
    hmac.update(\`\${clientSeed}:\${nonce}:\${currentRound}\`);
    const buffer = hmac.digest(); // 32 bytes

    while (currentRoundCursor < 32) {
      yield Number(buffer[currentRoundCursor]);
      currentRoundCursor += 1;
    }
    currentRoundCursor = 0;
    currentRound += 1;
  }
}`;

export default function Implementation() {
  const t = useTranslations("ProvablyFair");
  const site = { site: capitalize(process.env.NEXT_PUBLIC_SITE_NAME ?? "") };

  return (
    <Page title={t("Implementation")}>
      <Section title={t("impl_rng_title")}>
        <Text>{t("impl_rng_desc")}</Text>
        <Code>{"HMAC_SHA256(serverSeed, clientSeed:nonce:currentRound)"}</Code>
      </Section>

      <Section title={t("impl_server_title")}>
        <Text>{t("impl_server_desc", site)}</Text>
      </Section>

      <Section title={t("impl_client_title")}>
        <Text>{t("impl_client_desc")}</Text>
      </Section>

      <Section title={t("impl_nonce_title")}>
        <Text>{t("impl_nonce_desc")}</Text>
      </Section>

      <Section title={t("impl_cursor_title")}>
        <Text>{t("impl_cursor_desc")}</Text>
        <Text>{t("impl_code_label")}</Text>
        <Code>{BYTE_GENERATOR}</Code>
      </Section>
    </Page>
  );
}
