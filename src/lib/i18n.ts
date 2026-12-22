export type Locale = "id" | "en";

export interface DuelCopy {
  searchPlaceholder: string;
  allArchetypes: string;
  allAttributes: string;
  allCategories: string;
  reset: string;
  deckButton: string;
  entries: string;
  loading: string;
  errorFetch: string;
  retry: string;
  emptyResult: string;
  prev: string;
  next: string;
  back: string;
  addToDeck: string;
  maxReached: string;
  inDeckLabel: string;
  cardEffect: string;
  deckModalTitle: string;
  mainDeck: string;
  extraDeck: string;
  emptyDeck: string;
  testHandTitle: string;
  drawNewHand: string;
  drawOneMore: string;
  exportYdk: string;
  clearDeck: string;
  monsters: string;
  spells: string;
  traps: string;
}

export const DUEL_COPY: Record<Locale, DuelCopy> = {
  id: {
    searchPlaceholder: "Cari kartu Yu-Gi-Oh! (Blue-Eyes, Ash Blossom, Dark Magician)...",
    allArchetypes: "Semua Archetype",
    allAttributes: "Semua Attribute",
    allCategories: "Semua Tipe",
    reset: "Reset",
    deckButton: "Deck",
    entries: "kartu",
    loading: "Memuat katalog kartu...",
    errorFetch: "Gagal memuat kartu dari YGOPRODeck API.",
    retry: "Coba lagi",
    emptyResult: "Tidak ada kartu yang cocok dengan filter ini.",
    prev: "Prev",
    next: "Next",
    back: "Kembali ke Katalog",
    addToDeck: "Tambah ke Deck",
    maxReached: "Maksimal (3/3)",
    inDeckLabel: "di Deck",
    cardEffect: "Teks Efek Kartu",
    deckModalTitle: "Deck Builder",
    mainDeck: "Main Deck",
    extraDeck: "Extra Deck",
    emptyDeck: "Deck masih kosong. Klik kartu di katalog untuk mulai menyusun deck.",
    testHandTitle: "Simulasi Test Opening Hand",
    drawNewHand: "Tarik 5 Kartu",
    drawOneMore: "Draw +1",
    exportYdk: "Export .ydk",
    clearDeck: "Kosongkan",
    monsters: "Monster",
    spells: "Spell",
    traps: "Trap",
  },
  en: {
    searchPlaceholder: "Search Yu-Gi-Oh! cards (Blue-Eyes, Ash Blossom, Dark Magician)...",
    allArchetypes: "All Archetypes",
    allAttributes: "All Attributes",
    allCategories: "All Types",
    reset: "Reset",
    deckButton: "Deck",
    entries: "cards",
    loading: "Loading card database...",
    errorFetch: "Failed to fetch cards from YGOPRODeck API.",
    retry: "Retry",
    emptyResult: "No cards matched your filters.",
    prev: "Prev",
    next: "Next",
    back: "Back to Catalog",
    addToDeck: "Add to Deck",
    maxReached: "Max Copies (3/3)",
    inDeckLabel: "in Deck",
    cardEffect: "Card Text",
    deckModalTitle: "Deck Builder",
    mainDeck: "Main Deck",
    extraDeck: "Extra Deck",
    emptyDeck: "Your deck is empty. Open any card to start building.",
    testHandTitle: "Test Opening Hand Simulator",
    drawNewHand: "Draw 5 Cards",
    drawOneMore: "Draw +1",
    exportYdk: "Export .ydk",
    clearDeck: "Clear",
    monsters: "Monsters",
    spells: "Spells",
    traps: "Traps",
  },
};
