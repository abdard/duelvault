import type { YgoCard } from "./ygoApi";

export interface DeckCardEntry {
  id: number;
  name: string;
  type: string;
  frameType: string;
  imageSmall: string;
  count: number;
}

export interface DeckState {
  main: DeckCardEntry[];
  extra: DeckCardEntry[];
}

export const MAX_COPIES = 3;
export const MAX_MAIN_DECK = 60;
export const MIN_MAIN_DECK = 40;
export const MAX_EXTRA_DECK = 15;

const EXTRA_FRAMES = new Set([
  "fusion",
  "synchro",
  "xyz",
  "link",
  "fusion_pendulum",
  "synchro_pendulum",
  "xyz_pendulum",
]);

export function isExtraDeckCard(card: { frameType: string; type: string }): boolean {
  const frame = card.frameType.toLowerCase();
  if (EXTRA_FRAMES.has(frame)) return true;
  const t = card.type.toLowerCase();
  return (
    t.includes("fusion") ||
    t.includes("synchro") ||
    t.includes("xyz") ||
    t.includes("link")
  );
}

export function countDeckCards(entries: DeckCardEntry[]): number {
  return entries.reduce((sum, e) => sum + e.count, 0);
}

export function getCardCopyCount(deck: DeckState, cardId: number): number {
  const m = deck.main.find((c) => c.id === cardId)?.count ?? 0;
  const e = deck.extra.find((c) => c.id === cardId)?.count ?? 0;
  return m + e;
}

export function addCardToDeck(deck: DeckState, card: YgoCard): DeckState {
  if (getCardCopyCount(deck, card.id) >= MAX_COPIES) return deck;

  const isExtra = isExtraDeckCard(card);
  const targetList = isExtra ? deck.extra : deck.main;
  const limit = isExtra ? MAX_EXTRA_DECK : MAX_MAIN_DECK;
  if (countDeckCards(targetList) >= limit) return deck;

  const existing = targetList.find((c) => c.id === card.id);
  const nextList = existing
    ? targetList.map((c) =>
        c.id === card.id ? { ...c, count: c.count + 1 } : c
      )
    : [
        ...targetList,
        {
          id: card.id,
          name: card.name,
          type: card.type,
          frameType: card.frameType,
          imageSmall: card.imageSmall,
          count: 1,
        },
      ];

  return isExtra ? { ...deck, extra: nextList } : { ...deck, main: nextList };
}

export function removeCardFromDeck(deck: DeckState, cardId: number): DeckState {
  const decrement = (list: DeckCardEntry[]) =>
    list
      .map((c) => (c.id === cardId ? { ...c, count: c.count - 1 } : c))
      .filter((c) => c.count > 0);

  return {
    main: decrement(deck.main),
    extra: decrement(deck.extra),
  };
}

export function getMainDeckRatios(main: DeckCardEntry[]): {
  monsters: number;
  spells: number;
  traps: number;
} {
  let monsters = 0;
  let spells = 0;
  let traps = 0;

  for (const item of main) {
    const f = item.frameType.toLowerCase();
    if (f === "spell") spells += item.count;
    else if (f === "trap") traps += item.count;
    else monsters += item.count;
  }

  return { monsters, spells, traps };
}

export function buildShuffledMainPool(main: DeckCardEntry[]): DeckCardEntry[] {
  const pool: DeckCardEntry[] = [];
  for (const entry of main) {
    for (let i = 0; i < entry.count; i++) {
      pool.push(entry);
    }
  }
  // Fisher-Yates shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

export function exportDeckToYdk(deck: DeckState): string {
  const lines: string[] = ["#created by DuelVault", "#main"];
  for (const entry of deck.main) {
    for (let i = 0; i < entry.count; i++) lines.push(String(entry.id));
  }
  lines.push("#extra");
  for (const entry of deck.extra) {
    for (let i = 0; i < entry.count; i++) lines.push(String(entry.id));
  }
  lines.push("!side");
  return lines.join("\n");
}
