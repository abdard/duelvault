import { useRef, useState } from "react";
import {
  AlertTriangle,
  Download,
  Loader2,
  Minus,
  Plus,
  Shuffle,
  Upload,
  X,
} from "lucide-react";
import {
  addCardToDeck,
  buildShuffledMainPool,
  countDeckCards,
  exportDeckToYdk,
  getBanlistWarnings,
  getDeckTotalPriceUsd,
  getMainDeckRatios,
  MAX_EXTRA_DECK,
  MAX_MAIN_DECK,
  parseYdkText,
  type DeckCardEntry,
  type DeckState,
} from "../lib/deckEngine";
import type { DuelCopy } from "../lib/i18n";
import { fetchCardsByIds } from "../lib/ygoApi";

interface DeckModalProps {
  open: boolean;
  onClose: () => void;
  deck: DeckState;
  copy: DuelCopy;
  onReplaceDeck: (next: DeckState) => void;
  onIncrement: (entry: DeckCardEntry) => void;
  onDecrement: (cardId: number) => void;
  onClear: () => void;
}

export function DeckModal({
  open,
  onClose,
  deck,
  copy,
  onReplaceDeck,
  onIncrement,
  onDecrement,
  onClear,
}: DeckModalProps) {
  const [shuffledPool, setShuffledPool] = useState<DeckCardEntry[]>([]);
  const [handSize, setHandSize] = useState(0);
  const [importing, setImporting] = useState(false);
  const [notice, setNotice] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const mainCount = countDeckCards(deck.main);
  const extraCount = countDeckCards(deck.extra);
  const ratios = getMainDeckRatios(deck.main);
  const totalUsd = getDeckTotalPriceUsd(deck);
  const banWarnings = getBanlistWarnings(deck);
  const currentHand = shuffledPool.slice(0, handSize);

  function handleDrawNewHand() {
    const pool = buildShuffledMainPool(deck.main);
    setShuffledPool(pool);
    setHandSize(Math.min(5, pool.length));
  }

  function handleDrawOne() {
    if (handSize < shuffledPool.length) {
      setHandSize((s) => s + 1);
    }
  }

  function handleExportYdk() {
    const text = exportDeckToYdk(deck);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "duelvault-deck.ydk";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleImportYdk(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const text = await file.text();
      const { mainIds, extraIds } = parseYdkText(text);
      const allIds = [...mainIds, ...extraIds];
      const fetched = await fetchCardsByIds(allIds);
      const cardMap = new Map(fetched.map((c) => [c.id, c]));

      let nextDeck: DeckState = { main: [], extra: [] };
      for (const id of allIds) {
        const card = cardMap.get(id);
        if (card) nextDeck = addCardToDeck(nextDeck, card);
      }
      onReplaceDeck(nextDeck);
      setNotice(copy.importYdkSuccess);
      setTimeout(() => setNotice(""), 2500);
    } finally {
      setImporting(false);
      e.target.value = "";
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/30 p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[88dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-white border border-[#ECECEF] p-5 sm:p-6 shadow-xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#141416]">
              {copy.deckModalTitle}
            </h2>
            <p className="text-xs text-[#686870] mt-0.5 tabular-nums">
              {copy.mainDeck}: {mainCount}/{MAX_MAIN_DECK} · {copy.extraDeck}:{" "}
              {extraCount}/{MAX_EXTRA_DECK} ({ratios.monsters} {copy.monsters},{" "}
              {ratios.spells} {copy.spells}, {ratios.traps} {copy.traps})
              {totalUsd > 0 ? ` · ${copy.estDeckPrice}: $${totalUsd.toFixed(2)}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#686870] hover:bg-[#F5F5F7] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Banlist Warnings */}
        {banWarnings.length > 0 && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 space-y-1">
            <p className="font-bold inline-flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              {copy.banlistWarningTitle}
            </p>
            <ul className="list-disc pl-5 space-y-0.5">
              {banWarnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        {notice && (
          <p className="text-xs font-medium text-emerald-700">{notice}</p>
        )}

        {mainCount === 0 && extraCount === 0 ? (
          <p className="text-sm text-[#686870] py-8 text-center">
            {copy.emptyDeck}
          </p>
        ) : (
          <>
            {mainCount >= 5 && (
              <div className="rounded-2xl bg-[#F7F7F8] border border-[#ECECEF] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#141416]">
                    {copy.testHandTitle}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDrawNewHand}
                      className="px-3 py-1.5 rounded-lg bg-[#141416] text-white text-xs font-semibold hover:bg-black inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Shuffle className="w-3.5 h-3.5" />
                      <span>{copy.drawNewHand}</span>
                    </button>
                    {currentHand.length > 0 &&
                      currentHand.length < shuffledPool.length && (
                        <button
                          type="button"
                          onClick={handleDrawOne}
                          className="px-3 py-1.5 rounded-lg border border-[#E4E4E8] bg-white text-xs font-semibold text-[#141416] hover:bg-[#F5F5F7] cursor-pointer"
                        >
                          {copy.drawOneMore}
                        </button>
                      )}
                  </div>
                </div>

                {currentHand.length > 0 && (
                  <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
                    {currentHand.map((c, idx) => (
                      <div key={`${c.id}-${idx}`} className="text-center">
                        <img
                          src={c.imageSmall}
                          alt={c.name}
                          className="w-full aspect-[421/614] object-contain rounded"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {[
              { title: `${copy.mainDeck} (${mainCount})`, list: deck.main },
              { title: `${copy.extraDeck} (${extraCount})`, list: deck.extra },
            ].map(
              (group) =>
                group.list.length > 0 && (
                  <div key={group.title} className="space-y-2">
                    <h3 className="text-xs font-semibold text-[#8E8E95]">
                      {group.title}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {group.list.map((entry) => (
                        <div
                          key={entry.id}
                          className="flex items-center gap-2.5 p-2 rounded-xl border border-[#ECECEF]"
                        >
                          <img
                            src={entry.imageSmall}
                            alt={entry.name}
                            className="w-9 aspect-[421/614] object-contain shrink-0 rounded"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-[#141416] truncate">
                              {entry.name}
                            </p>
                            <p className="text-[11px] text-[#8E8E95] truncate">
                              {entry.type}
                            </p>
                          </div>
                          <div className="inline-flex items-center rounded-lg border border-[#E4E4E8] overflow-hidden shrink-0">
                            <button
                              type="button"
                              onClick={() => onDecrement(entry.id)}
                              className="w-6 h-6 flex items-center justify-center text-[#52525B] hover:bg-[#F5F5F7] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-xs font-bold tabular-nums">
                              {entry.count}
                            </span>
                            <button
                              type="button"
                              disabled={entry.count >= 3}
                              onClick={() => onIncrement(entry)}
                              className="w-6 h-6 flex items-center justify-center text-[#52525B] hover:bg-[#F5F5F7] disabled:opacity-35 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
            )}
          </>
        )}

        {/* Footer: Import .ydk / Export .ydk / Clear */}
        <div className="pt-3 border-t border-[#ECECEF] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={importing}
              onClick={() => fileRef.current?.click()}
              className="px-3 py-1.5 rounded-xl border border-[#E4E4E8] text-xs font-semibold text-[#141416] hover:bg-[#F5F5F7] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {importing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>{copy.importYdk}</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".ydk,text/plain"
              onChange={handleImportYdk}
              className="hidden"
            />

            {(mainCount > 0 || extraCount > 0) && (
              <button
                type="button"
                onClick={() => {
                  setShuffledPool([]);
                  setHandSize(0);
                  onClear();
                }}
                className="text-xs font-medium text-rose-600 hover:text-rose-800 cursor-pointer"
              >
                {copy.clearDeck}
              </button>
            )}
          </div>

          {(mainCount > 0 || extraCount > 0) && (
            <button
              type="button"
              onClick={handleExportYdk}
              className="px-3.5 py-2 rounded-xl bg-[#141416] text-white text-xs font-semibold hover:bg-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{copy.exportYdk}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
