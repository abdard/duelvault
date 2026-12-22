import { useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Layers,
  RotateCcw,
  Search,
  Swords,
} from "lucide-react";
import {
  addCardToDeck,
  countDeckCards,
  getCardCopyCount,
  removeCardFromDeck,
  type DeckCardEntry,
  type DeckState,
} from "./lib/deckEngine";
import { DUEL_COPY, type Locale } from "./lib/i18n";
import {
  CARD_ATTRIBUTES,
  CARD_LEVELS,
  fetchCardById,
  fetchCards,
  POPULAR_ARCHETYPES,
  type YgoCard,
} from "./lib/ygoApi";
import { CardDetail } from "./components/CardDetail";
import { CardTile } from "./components/CardTile";
import { DeckModal } from "./components/DeckModal";
import { DuelArena } from "./components/DuelArena";

const LOCALE_KEY = "duelvault_locale";
const DECK_KEY = "duelvault_deck";
const PAGE_SIZE = 20;

function readCardIdFromUrl(): number | null {
  try {
    const raw = new URLSearchParams(window.location.search).get("card");
    const n = raw ? Number(raw) : NaN;
    return Number.isInteger(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [locale, setLocale] = useState<Locale>(() => {
    try {
      return localStorage.getItem(LOCALE_KEY) === "en" ? "en" : "id";
    } catch {
      return "id";
    }
  });
  const copy = DUEL_COPY[locale];

  const [searchInput, setSearchInput] = useState("");
  const [debouncedName, setDebouncedName] = useState("");
  const [archetype, setArchetype] = useState("");
  const [attribute, setAttribute] = useState("");
  const [cardType, setCardType] = useState("");
  const [level, setLevel] = useState("");
  const [sort, setSort] = useState<"name" | "atk" | "level">("name");
  const [page, setPage] = useState(0);

  const [cards, setCards] = useState<YgoCard[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);

  const [selectedCard, setSelectedCard] = useState<YgoCard | null>(null);
  const [duelMode, setDuelMode] = useState(false);
  const [deckOpen, setDeckOpen] = useState(false);

  const [deck, setDeck] = useState<DeckState>(() => {
    try {
      const raw = localStorage.getItem(DECK_KEY);
      if (!raw) return { main: [], extra: [] };
      return JSON.parse(raw) as DeckState;
    } catch {
      return { main: [], extra: [] };
    }
  });

  const openCard = useCallback((card: YgoCard | null) => {
    setSelectedCard(card);
    setDuelMode(false);
    const url = new URL(window.location.href);
    if (card) url.searchParams.set("card", String(card.id));
    else url.searchParams.delete("card");
    window.history.pushState({ cardId: card?.id ?? null }, "", url.toString());
  }, []);

  // Load deep-linked card on initial load or Back/Forward
  useEffect(() => {
    function syncFromUrl() {
      const id = readCardIdFromUrl();
      if (!id) {
        setSelectedCard(null);
        return;
      }
      fetchCardById(id).then((c) => {
        if (c) setSelectedCard(c);
      });
    }
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LOCALE_KEY, locale);
    } catch {
      // ignore
    }
  }, [locale]);

  useEffect(() => {
    try {
      localStorage.setItem(DECK_KEY, JSON.stringify(deck));
    } catch {
      // ignore
    }
  }, [deck]);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedName(searchInput.trim());
      setPage(0);
    }, 340);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    fetchCards(
      {
        fname: debouncedName,
        archetype,
        attribute,
        type: cardType,
        level,
        sort,
        num: PAGE_SIZE,
        offset: page * PAGE_SIZE,
      },
      controller.signal
    )
      .then((res) => {
        setCards(res.cards);
        setTotal(res.total);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError("fetch_error");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [debouncedName, archetype, attribute, cardType, level, sort, page, tick]);

  const handleAddCard = useCallback((card: YgoCard) => {
    setDeck((prev) => addCardToDeck(prev, card));
  }, []);

  const handleIncrementEntry = useCallback((entry: DeckCardEntry) => {
    setDeck((prev) =>
      addCardToDeck(prev, {
        id: entry.id,
        name: entry.name,
        type: entry.type,
        frameType: entry.frameType,
        atk: entry.atk,
        def: entry.def,
        level: entry.level,
        banTcg: entry.banTcg,
        priceUsd: entry.priceUsd ?? 0,
        desc: "",
        race: "",
        imageSmall: entry.imageSmall,
        imageFull: entry.imageSmall,
      })
    );
  }, []);

  const handleRemoveCard = useCallback((cardId: number) => {
    setDeck((prev) => removeCardFromDeck(prev, cardId));
  }, []);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const totalDeckCount = countDeckCards(deck.main) + countDeckCards(deck.extra);
  const hasFilter = Boolean(
    searchInput.trim() || archetype || attribute || cardType || level
  );

  return (
    <div className="min-h-screen bg-white text-[#141416] pb-16">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#ECECEF]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => openCard(null)}
            className="text-lg font-bold tracking-tight text-[#141416] cursor-pointer"
          >
            DuelVault
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setDuelMode((prev) => !prev);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                duelMode
                  ? "bg-[#B45309] text-white"
                  : "border border-[#E4E4E8] bg-white hover:bg-[#F5F5F7] text-[#141416]"
              }`}
            >
              <Swords className="w-3.5 h-3.5" />
              <span>{copy.duelButton}</span>
            </button>

            <button
              type="button"
              onClick={() => setDeckOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-[#F5F5F7] hover:bg-[#EBEBEF] text-xs font-semibold text-[#141416] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>
                {copy.deckButton} ({totalDeckCount})
              </span>
            </button>

            <div
              role="group"
              aria-label="Language"
              className="inline-flex rounded-lg bg-[#F5F5F7] p-0.5 text-xs font-semibold"
            >
              <button
                type="button"
                onClick={() => setLocale("id")}
                className={`px-2 py-1 rounded-md cursor-pointer ${
                  locale === "id"
                    ? "bg-white text-[#141416] shadow-2xs"
                    : "text-[#8E8E95]"
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLocale("en")}
                className={`px-2 py-1 rounded-md cursor-pointer ${
                  locale === "en"
                    ? "bg-white text-[#141416] shadow-2xs"
                    : "text-[#8E8E95]"
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-7">
        {duelMode ? (
          <DuelArena
            playerDeckEntries={deck.main}
            copy={copy}
            onExit={() => setDuelMode(false)}
          />
        ) : selectedCard ? (
          <CardDetail
            card={selectedCard}
            copies={getCardCopyCount(deck, selectedCard.id)}
            copy={copy}
            onBack={() => openCard(null)}
            onAdd={handleAddCard}
            onRemove={handleRemoveCard}
            onSelectArchetype={(arch) => {
              setArchetype(arch);
              setPage(0);
              openCard(null);
            }}
          />
        ) : (
          <section className="space-y-6">
            <div className="space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#8E8E95] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={copy.searchPlaceholder}
                  className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-[#F5F5F7] text-[#141416] placeholder:text-[#8E8E95] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#B45309]/25"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={copy.allArchetypes}
                  value={archetype}
                  onChange={(e) => {
                    setArchetype(e.target.value);
                    setPage(0);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#F5F5F7] text-xs font-medium text-[#141416] cursor-pointer"
                >
                  <option value="">{copy.allArchetypes}</option>
                  {POPULAR_ARCHETYPES.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>

                <select
                  aria-label={copy.allAttributes}
                  value={attribute}
                  onChange={(e) => {
                    setAttribute(e.target.value);
                    setPage(0);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#F5F5F7] text-xs font-medium text-[#141416] cursor-pointer"
                >
                  <option value="">{copy.allAttributes}</option>
                  {CARD_ATTRIBUTES.map((attr) => (
                    <option key={attr} value={attr}>
                      {attr}
                    </option>
                  ))}
                </select>

                <select
                  aria-label={copy.allLevels}
                  value={level}
                  onChange={(e) => {
                    setLevel(e.target.value);
                    setPage(0);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#F5F5F7] text-xs font-medium text-[#141416] cursor-pointer"
                >
                  <option value="">{copy.allLevels}</option>
                  {CARD_LEVELS.map((lv) => (
                    <option key={lv} value={lv}>
                      Lv {lv}
                    </option>
                  ))}
                </select>

                <select
                  aria-label={copy.allCategories}
                  value={cardType}
                  onChange={(e) => {
                    setCardType(e.target.value);
                    setPage(0);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#F5F5F7] text-xs font-medium text-[#141416] cursor-pointer"
                >
                  <option value="">{copy.allCategories}</option>
                  <option value="Effect Monster">Effect Monster</option>
                  <option value="Normal Monster">Normal Monster</option>
                  <option value="Fusion Monster">Fusion Monster</option>
                  <option value="Synchro Monster">Synchro Monster</option>
                  <option value="XYZ Monster">XYZ Monster</option>
                  <option value="Link Monster">Link Monster</option>
                  <option value="Spell Card">Spell Card</option>
                  <option value="Trap Card">Trap Card</option>
                </select>

                <select
                  aria-label="Sort"
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value as "name" | "atk" | "level");
                    setPage(0);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#F5F5F7] text-xs font-medium text-[#141416] cursor-pointer"
                >
                  <option value="name">{copy.sortName}</option>
                  <option value="atk">{copy.sortAtk}</option>
                  <option value="level">{copy.sortLevel}</option>
                </select>

                {hasFilter && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput("");
                      setDebouncedName("");
                      setArchetype("");
                      setAttribute("");
                      setCardType("");
                      setLevel("");
                      setPage(0);
                    }}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#686870] hover:text-[#141416] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{copy.reset}</span>
                  </button>
                )}

                <span className="ml-auto text-xs text-[#8E8E95] tabular-nums">
                  {total.toLocaleString()} {copy.entries}
                </span>
              </div>
            </div>

            {error ? (
              <div className="rounded-2xl border border-[#ECECEF] p-12 text-center">
                <p className="text-sm text-[#141416]">{copy.errorFetch}</p>
                <button
                  type="button"
                  onClick={() => setTick((t) => t + 1)}
                  className="mt-4 px-4 py-2 rounded-xl bg-[#141416] text-white text-xs font-semibold cursor-pointer"
                >
                  {copy.retry}
                </button>
              </div>
            ) : loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
                {Array.from({ length: 15 }).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-[#ECECEF] p-2.5 animate-pulse space-y-2"
                  >
                    <div className="aspect-[421/614] rounded-lg bg-[#F5F5F7]" />
                    <div className="h-3.5 w-3/4 bg-[#EBEBEF] rounded" />
                  </div>
                ))}
              </div>
            ) : cards.length === 0 ? (
              <div className="rounded-2xl border border-[#ECECEF] p-14 text-center">
                <p className="text-sm text-[#686870]">{copy.emptyResult}</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
                {cards.map((card) => (
                  <CardTile
                    key={card.id}
                    card={card}
                    copies={getCardCopyCount(deck, card.id)}
                    onInspect={(c) => {
                      openCard(c);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    onQuickAdd={handleAddCard}
                  />
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 border-t border-[#ECECEF]">
                <button
                  type="button"
                  disabled={page <= 0 || loading}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-3.5 py-2 rounded-xl border border-[#E4E4E8] text-xs font-medium text-[#141416] hover:bg-[#F5F5F7] disabled:opacity-35 inline-flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{copy.prev}</span>
                </button>
                <span className="text-xs text-[#686870] tabular-nums">
                  {page + 1} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages - 1 || loading}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3.5 py-2 rounded-xl border border-[#E4E4E8] text-xs font-medium text-[#141416] hover:bg-[#F5F5F7] disabled:opacity-35 inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>{copy.next}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      <DeckModal
        open={deckOpen}
        onClose={() => setDeckOpen(false)}
        deck={deck}
        copy={copy}
        onReplaceDeck={(next) => setDeck(next)}
        onIncrement={handleIncrementEntry}
        onDecrement={handleRemoveCard}
        onClear={() => setDeck({ main: [], extra: [] })}
      />
    </div>
  );
}
