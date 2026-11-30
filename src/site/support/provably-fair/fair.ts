// Provably fair helpers: HMAC-SHA256 byte generation and game result conversion.
// Runs entirely in the browser via Web Crypto.

const encoder = new TextEncoder();

const toHex = (buf: ArrayBuffer) =>
  Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");

export async function sha256Hex(value: string): Promise<string> {
  return toHex(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}

async function hmacSha256(key: string, message: string): Promise<Uint8Array> {
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(message)));
}

/** Returns `count` floats in [0, 1), each built from 4 bytes of HMAC_SHA256(serverSeed, `${clientSeed}:${nonce}:${round}`). */
export async function generateFloats(
  serverSeed: string,
  clientSeed: string,
  nonce: number,
  count: number
): Promise<number[]> {
  const bytes: number[] = [];
  for (let round = 0; bytes.length < count * 4; round++) {
    bytes.push(...(await hmacSha256(serverSeed, `${clientSeed}:${nonce}:${round}`)));
  }
  const floats: number[] = [];
  for (let i = 0; i < count; i++) {
    const chunk = bytes.slice(i * 4, i * 4 + 4);
    floats.push(chunk.reduce((sum, byte, j) => sum + byte / 256 ** (j + 1), 0));
  }
  return floats;
}

/** Fisher-Yates pick: each float selects one of the remaining items. */
function shuffle(floats: number[], size: number): number[] {
  const remaining = Array.from({ length: size }, (_, i) => i);
  return floats.map((f) => remaining.splice(Math.floor(f * remaining.length), 1)[0]);
}

export type FairGame = "dice" | "limbo" | "roulette" | "plinko" | "mines" | "keno";

export const FAIR_GAMES: { id: FairGame; name: string }[] = [
  { id: "dice", name: "Dice" },
  { id: "limbo", name: "Limbo" },
  { id: "roulette", name: "Roulette" },
  { id: "plinko", name: "Plinko" },
  { id: "mines", name: "Mines" },
  { id: "keno", name: "Keno" },
];

export const PLINKO_ROWS = [8, 9, 10, 11, 12, 13, 14, 15, 16];
export const MINES_COUNT = Array.from({ length: 24 }, (_, i) => i + 1);

export async function calculateResult(
  game: FairGame,
  serverSeed: string,
  clientSeed: string,
  nonce: number,
  options: { rows: number; mines: number }
): Promise<string> {
  switch (game) {
    case "dice": {
      const [f] = await generateFloats(serverSeed, clientSeed, nonce, 1);
      return (Math.floor(f * 10001) / 100).toFixed(2);
    }
    case "limbo": {
      const [f] = await generateFloats(serverSeed, clientSeed, nonce, 1);
      const multiplier = Math.floor(((1e8 / (f * 1e8)) * 0.99) * 100) / 100;
      return `${Math.max(multiplier, 1).toFixed(2)}x`;
    }
    case "roulette": {
      const [f] = await generateFloats(serverSeed, clientSeed, nonce, 1);
      return String(Math.floor(f * 37));
    }
    case "plinko": {
      const floats = await generateFloats(serverSeed, clientSeed, nonce, options.rows);
      return String(floats.reduce((sum, f) => sum + Math.floor(f * 2), 0));
    }
    case "mines": {
      const floats = await generateFloats(serverSeed, clientSeed, nonce, 24);
      return shuffle(floats, 25)
        .slice(0, options.mines)
        .map((tile) => tile + 1)
        .join(", ");
    }
    case "keno": {
      const floats = await generateFloats(serverSeed, clientSeed, nonce, 10);
      return shuffle(floats, 40)
        .map((n) => n + 1)
        .join(", ");
    }
  }
}
