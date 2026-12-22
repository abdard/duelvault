export type Locale = "id" | "en";

export interface DuelCopy {
  searchPlaceholder: string;
  allArchetypes: string;
  allAttributes: string;
  allCategories: string;
  allLevels: string;
  sortName: string;
  sortAtk: string;
  sortLevel: string;
  reset: string;
  deckButton: string;
  duelButton: string;
  entries: string;
  loading: string;
  errorFetch: string;
  retry: string;
  emptyResult: string;
  prev: string;
  next: string;
  back: string;
  copyLink: string;
  copied: string;
  addToDeck: string;
  maxReached: string;
  cardEffect: string;
  marketPrice: string;
  deckModalTitle: string;
  mainDeck: string;
  extraDeck: string;
  emptyDeck: string;
  testHandTitle: string;
  drawNewHand: string;
  drawOneMore: string;
  exportYdk: string;
  importYdk: string;
  importYdkSuccess: string;
  estDeckPrice: string;
  banlistWarningTitle: string;
  clearDeck: string;
  monsters: string;
  spells: string;
  traps: string;
  duelTitle: string;
  duelSubtitle: string;
  duelEndTurn: string;
  duelRestart: string;
  duelDirectAttack: string;
  duelYourField: string;
  duelAiField: string;
  duelYourHand: string;
  duelLogTitle: string;
  duelWin: string;
  duelLose: string;
  duelSummonAtk: string;
  duelSetDef: string;
  duelActivate: string;
}

export const DUEL_COPY: Record<Locale, DuelCopy> = {
  id: {
    searchPlaceholder: "Cari kartu Yu-Gi-Oh! (Blue-Eyes, Ash Blossom, Dark Magician)...",
    allArchetypes: "Semua Archetype",
    allAttributes: "Semua Attribute",
    allCategories: "Semua Tipe",
    allLevels: "Semua Level",
    sortName: "Urut Nama",
    sortAtk: "ATK Tertinggi",
    sortLevel: "Level Tertinggi",
    reset: "Reset",
    deckButton: "Deck",
    duelButton: "Main Duel",
    entries: "kartu",
    loading: "Memuat katalog kartu...",
    errorFetch: "Gagal memuat kartu dari YGOPRODeck API.",
    retry: "Coba lagi",
    emptyResult: "Tidak ada kartu yang cocok dengan filter ini.",
    prev: "Prev",
    next: "Next",
    back: "Kembali ke Katalog",
    copyLink: "Salin Link",
    copied: "Tersalin",
    addToDeck: "Tambah ke Deck",
    maxReached: "Maksimal (3/3)",
    cardEffect: "Teks Efek Kartu",
    marketPrice: "Estimasi Harga",
    deckModalTitle: "Deck Builder",
    mainDeck: "Main Deck",
    extraDeck: "Extra Deck",
    emptyDeck: "Deck masih kosong. Klik kartu di katalog atau impor file .ydk.",
    testHandTitle: "Simulasi Test Opening Hand",
    drawNewHand: "Tarik 5 Kartu",
    drawOneMore: "Draw +1",
    exportYdk: "Export .ydk",
    importYdk: "Import .ydk",
    importYdkSuccess: "Deck .ydk berhasil diimpor!",
    estDeckPrice: "Est. Harga Deck",
    banlistWarningTitle: "Peringatan Banlist TCG",
    clearDeck: "Kosongkan",
    monsters: "Monster",
    spells: "Spell",
    traps: "Trap",
    duelTitle: "Mini Duel Arena (Speed Duel vs AI)",
    duelSubtitle: "4000 LP · Panggil monster dari tangan, serang lawan, atau aktifkan Spell/Trap.",
    duelEndTurn: "Akhiri Giliran",
    duelRestart: "Duel Baru",
    duelDirectAttack: "Serang Langsung",
    duelYourField: "Arena Kamu",
    duelAiField: "Arena AI",
    duelYourHand: "Tangan Kamu",
    duelLogTitle: "Log Pertarungan",
    duelWin: "Kamu Menang Duel!",
    duelLose: "LP Kamu Habis — AI Menang!",
    duelSummonAtk: "ATK",
    duelSetDef: "DEF",
    duelActivate: "Aktifkan",
  },
  en: {
    searchPlaceholder: "Search Yu-Gi-Oh! cards (Blue-Eyes, Ash Blossom, Dark Magician)...",
    allArchetypes: "All Archetypes",
    allAttributes: "All Attributes",
    allCategories: "All Types",
    allLevels: "All Levels",
    sortName: "Sort by Name",
    sortAtk: "Highest ATK",
    sortLevel: "Highest Level",
    reset: "Reset",
    deckButton: "Deck",
    duelButton: "Play Duel",
    entries: "cards",
    loading: "Loading card database...",
    errorFetch: "Failed to fetch cards from YGOPRODeck API.",
    retry: "Retry",
    emptyResult: "No cards matched your filters.",
    prev: "Prev",
    next: "Next",
    back: "Back to Catalog",
    copyLink: "Copy Link",
    copied: "Copied",
    addToDeck: "Add to Deck",
    maxReached: "Max Copies (3/3)",
    cardEffect: "Card Text",
    marketPrice: "Est. Price",
    deckModalTitle: "Deck Builder",
    mainDeck: "Main Deck",
    extraDeck: "Extra Deck",
    emptyDeck: "Your deck is empty. Open any card or import a .ydk file.",
    testHandTitle: "Test Opening Hand Simulator",
    drawNewHand: "Draw 5 Cards",
    drawOneMore: "Draw +1",
    exportYdk: "Export .ydk",
    importYdk: "Import .ydk",
    importYdkSuccess: ".ydk deck imported!",
    estDeckPrice: "Est. Deck Value",
    banlistWarningTitle: "TCG Banlist Warnings",
    clearDeck: "Clear",
    monsters: "Monsters",
    spells: "Spells",
    traps: "Traps",
    duelTitle: "Mini Duel Arena (Speed Duel vs AI)",
    duelSubtitle: "4000 LP · Summon monsters from hand, battle the AI, or activate Spells/Traps.",
    duelEndTurn: "End Turn",
    duelRestart: "New Duel",
    duelDirectAttack: "Direct Attack",
    duelYourField: "Your Field",
    duelAiField: "AI Field",
    duelYourHand: "Your Hand",
    duelLogTitle: "Battle Log",
    duelWin: "Victory! You won the Duel!",
    duelLose: "Defeat! Your LP reached 0.",
    duelSummonAtk: "ATK",
    duelSetDef: "DEF",
    duelActivate: "Activate",
  },
};
