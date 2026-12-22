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

const queryCache = new Map<string, { cards: YgoCard[]; total: number }>();

function normalizeCard(raw: RawYgoCard): YgoCard {
  const img = raw.card_images?.[0];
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

  const key = qs.toString();
  const cached = queryCache.get(key);
  if (cached) return cached;

  const res = await fetch(`${YGO_BASE}?${key}`, { signal });
  if (res.status === 400) {
    // YGOPRODeck returns 400 when no cards match filter
    return { cards: [], total: 0 };
  }
  if (!res.ok) throw new Error(`YGOPRODeck API error: ${res.status}`);

  const json = (await res.json()) as {
    data?: RawYgoCard[];
    meta?: { total_rows?: number };
  };

  const result = {
    cards: (json.data ?? []).map(normalizeCard),
    total: json.meta?.total_rows ?? (json.data?.length ?? 0),
  };
  queryCache.set(key, result);
  return result;
}
