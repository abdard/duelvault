const YGO_BASE = "https://db.ygoprodeck.com/api/v7/cardinfo.php";

export interface YgoCard {
  id: number;
  name: string;
  type: string;
  frameType: string;
  desc: string;
  atk?: number;
  def?: number;
  level?: number;
  linkval?: number;
  race: string;
  attribute?: string;
  archetype?: string;
  banTcg?: string;
  banOcg?: string;
  priceUsd: number;
  imageSmall: string;
  imageFull: string;
}

interface RawYgoCard {
  id: number;
  name: string;
  type: string;
  frameType: string;
  desc: string;
  atk?: number;
  def?: number;
  level?: number;
  linkval?: number;
  race: string;
  attribute?: string;
  archetype?: string;
  banlist_info?: {
    ban_tcg?: string;
    ban_ocg?: string;
  };
  card_prices?: Array<{
    tcgplayer_price?: string;
    cardmarket_price?: string;
  }>;
  card_images?: Array<{
    image_url?: string;
    image_url_small?: string;
  }>;
}

export interface CardSearchParams {
  fname?: string;
  type?: string;
  attribute?: string;
  archetype?: string;
  level?: string;
  sort?: "name" | "atk" | "level";
  num?: number;
  offset?: number;
}

export const POPULAR_ARCHETYPES = [
  "Blue-Eyes",
  "Dark Magician",
  "HERO",
  "Sky Striker",
  "Branded",
  "Cyber Dragon",
  "Red-Eyes",
  "Stardust",
  "Utopia",
  "Labrynth",
] as const;

export const CARD_ATTRIBUTES = [
  "DARK",
  "LIGHT",
  "FIRE",
  "WATER",
  "WIND",
  "EARTH",
  "DIVINE",
] as const;

export const CARD_LEVELS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"] as const;

const queryCache = new Map<string, { cards: YgoCard[]; total: number }>();
const cardByIdCache = new Map<number, YgoCard>();

function normalizeCard(raw: RawYgoCard): YgoCard {
  const img = raw.card_images?.[0];
  const rawPrice = Number(
    raw.card_prices?.[0]?.tcgplayer_price ||
      raw.card_prices?.[0]?.cardmarket_price ||
      0
  );
  return {
    id: raw.id,
    name: raw.name,
    type: raw.type,
    frameType: raw.frameType,
    desc: raw.desc,
    atk: raw.atk,
    def: raw.def,
    level: raw.level,
    linkval: raw.linkval,
    race: raw.race,
    attribute: raw.attribute,
    archetype: raw.archetype,
    banTcg: raw.banlist_info?.ban_tcg,
    banOcg: raw.banlist_info?.ban_ocg,
    priceUsd: Number.isFinite(rawPrice) ? rawPrice : 0,
    imageSmall: img?.image_url_small ?? img?.image_url ?? "",
    imageFull: img?.image_url ?? img?.image_url_small ?? "",
  };
}

export async function fetchCards(
  params: CardSearchParams,
  signal?: AbortSignal
): Promise<{ cards: YgoCard[]; total: number }> {
  const qs = new URLSearchParams();
  const num = params.num ?? 20;
  const offset = params.offset ?? 0;

  qs.set("num", String(num));
  qs.set("offset", String(offset));
  if (params.fname?.trim()) qs.set("fname", params.fname.trim());
  if (params.type) qs.set("type", params.type);
  if (params.attribute) qs.set("attribute", params.attribute);
  if (params.archetype) qs.set("archetype", params.archetype);
  if (params.level) qs.set("level", params.level);
  if (params.sort) qs.set("sort", params.sort);

  const key = qs.toString();
  const cached = queryCache.get(key);
  if (cached) return cached;

  const res = await fetch(`${YGO_BASE}?${key}`, { signal });
  if (res.status === 400) {
    return { cards: [], total: 0 };
  }
  if (!res.ok) throw new Error(`YGOPRODeck API error: ${res.status}`);

  const json = (await res.json()) as {
    data?: RawYgoCard[];
    meta?: { total_rows?: number };
  };

  const cards = (json.data ?? []).map(normalizeCard);
  cards.forEach((c) => cardByIdCache.set(c.id, c));

  const result = {
    cards,
    total: json.meta?.total_rows ?? cards.length,
  };
  queryCache.set(key, result);
  return result;
}

export async function fetchCardById(
  id: number,
  signal?: AbortSignal
): Promise<YgoCard | null> {
  const hit = cardByIdCache.get(id);
  if (hit) return hit;

  const res = await fetch(`${YGO_BASE}?id=${id}`, { signal });
  if (!res.ok) return null;
  const json = (await res.json()) as { data?: RawYgoCard[] };
  const first = json.data?.[0];
  if (!first) return null;
  const card = normalizeCard(first);
  cardByIdCache.set(card.id, card);
  return card;
}

export async function fetchCardsByIds(
  ids: number[],
  signal?: AbortSignal
): Promise<YgoCard[]> {
  const unique = Array.from(new Set(ids)).filter((n) => n > 0);
  if (unique.length === 0) return [];

  const missing = unique.filter((id) => !cardByIdCache.has(id));
  if (missing.length > 0) {
    const res = await fetch(
      `${YGO_BASE}?id=${missing.slice(0, 80).join(",")}`,
      { signal }
    );
    if (res.ok) {
      const json = (await res.json()) as { data?: RawYgoCard[] };
      for (const raw of json.data ?? []) {
        const card = normalizeCard(raw);
        cardByIdCache.set(card.id, card);
      }
    }
  }

  return unique
    .map((id) => cardByIdCache.get(id))
    .filter((c): c is YgoCard => Boolean(c));
}
