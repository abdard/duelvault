import { useState } from "react";
import { ArrowLeft, RotateCcw, Shield, Swords, Zap } from "lucide-react";
import type { DeckCardEntry } from "../lib/deckEngine";
import {
  attackWithMonster,
  createDuelState,
  endPlayerTurnAndRunAi,
  isSpellOrTrap,
  playCardFromHand,
  STARTING_LP,
  type DuelState,
} from "../lib/duelEngine";
import type { DuelCopy } from "../lib/i18n";

interface DuelArenaProps {
  playerDeckEntries: DeckCardEntry[];
  copy: DuelCopy;
  onExit: () => void;
}

export function DuelArena({
  playerDeckEntries,
  copy,
  onExit,
}: DuelArenaProps) {
  const [duel, setDuel] = useState<DuelState>(() =>
    createDuelState(playerDeckEntries)
  );
  const [selectedAttacker, setSelectedAttacker] = useState<number | null>(null);

  const aiHasMonsters = duel.aiField.some((m) => m !== null);

  function handleRestart() {
    setSelectedAttacker(null);
    setDuel(createDuelState(playerDeckEntries));
  }

  function handleEndTurn() {
    setSelectedAttacker(null);
    setDuel((prev) => endPlayerTurnAndRunAi(prev));
  }

  function handleSelectPlayerSlot(slot: number) {
    const m = duel.playerField[slot];
    if (!m || m.position !== "ATK" || m.hasAttacked || duel.winner) return;
    setSelectedAttacker((prev) => (prev === slot ? null : slot));
  }

  function handleAttackTarget(target: number | "DIRECT") {
    if (selectedAttacker === null) return;
    setDuel((prev) => attackWithMonster(prev, selectedAttacker, target));
    setSelectedAttacker(null);
  }

  return (
    <section className="space-y-5">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#686870] hover:text-[#141416] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{copy.back}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRestart}
            className="px-3 py-1.5 rounded-xl border border-[#E4E4E8] text-xs font-semibold text-[#141416] hover:bg-[#F5F5F7] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{copy.duelRestart}</span>
          </button>

          {!duel.winner && (
            <button
              type="button"
              onClick={handleEndTurn}
              className="px-4 py-1.5 rounded-xl bg-[#141416] text-white text-xs font-semibold hover:bg-black cursor-pointer"
            >
              {copy.duelEndTurn} (Turn {duel.turn})
            </button>
          )}
        </div>
      </div>

      {/* LP Scoreboard */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-[#ECECEF] bg-white p-3.5">
          <div className="flex justify-between items-baseline">
            <span className="text-xs font-semibold text-[#686870]">Kamu</span>
            <span className="text-lg font-bold text-[#141416] tabular-nums">
              {duel.playerLp} LP
            </span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-[#F2F2F5] overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all"
              style={{ width: `${(duel.playerLp / STARTING_LP) * 100}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#ECECEF] bg-white p-3.5">
          <div className="flex justify-between items-baseline">
            <span className="text-xs font-semibold text-[#686870]">AI Duelist</span>
            <span className="text-lg font-bold text-[#141416] tabular-nums">
              {duel.aiLp} LP
            </span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-[#F2F2F5] overflow-hidden">
            <div
              className="h-full rounded-full bg-rose-600 transition-all"
              style={{ width: `${(duel.aiLp / STARTING_LP) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Winner Banner */}
      {duel.winner && (
        <div
          className={`rounded-2xl p-5 text-center border ${
            duel.winner === "PLAYER"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-rose-50 border-rose-200 text-rose-900"
          }`}
        >
          <p className="text-base font-bold">
            {duel.winner === "PLAYER" ? copy.duelWin : copy.duelLose}
          </p>
          <button
            type="button"
            onClick={handleRestart}
            className="mt-3 px-4 py-2 rounded-xl bg-[#141416] text-white text-xs font-semibold hover:bg-black cursor-pointer"
          >
            {copy.duelRestart}
          </button>
        </div>
      )}

      {/* Duel Board */}
      <div className="rounded-2xl border border-[#ECECEF] bg-[#FAFAFB] p-4 space-y-5">
        {/* AI Field */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#8E8E95]">
              {copy.duelAiField}
            </span>
            {selectedAttacker !== null && !aiHasMonsters && (
              <button
                type="button"
                onClick={() => handleAttackTarget("DIRECT")}
                className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold hover:bg-rose-700 inline-flex items-center gap-1 cursor-pointer"
              >
                <Swords className="w-3.5 h-3.5" />
                <span>{copy.duelDirectAttack}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {duel.aiField.map((slot, idx) => {
              const targetable = selectedAttacker !== null && slot !== null;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={!targetable}
                  onClick={() => handleAttackTarget(idx)}
                  className={`min-h-[126px] rounded-xl border p-2.5 flex flex-col items-center justify-center transition-all ${
                    targetable
                      ? "border-rose-500 bg-rose-50/70 ring-2 ring-rose-300 cursor-pointer"
                      : "border-dashed border-[#D4D4D8] bg-white"
                  }`}
                >
                  {slot ? (
                    <>
                      <img
                        src={slot.card.imageSmall}
                        alt={slot.card.name}
                        className="h-16 object-contain rounded"
                      />
                      <p className="text-[11px] font-bold text-[#141416] truncate w-full text-center mt-1">
                        {slot.card.name}
                      </p>
                      <p className="text-[10px] font-semibold text-rose-700 tabular-nums">
                        ATK {slot.card.atk + slot.atkBonus} / DEF {slot.card.def}
                      </p>
                    </>
                  ) : (
                    <span className="text-[11px] text-[#B4B4BC]">Empty</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Player Field */}
        <div className="space-y-2 pt-3 border-t border-[#ECECEF]">
          <span className="text-xs font-semibold text-[#8E8E95]">
            {copy.duelYourField}
          </span>
          <div className="grid grid-cols-3 gap-2.5">
            {duel.playerField.map((slot, idx) => {
              const canAttack =
                Boolean(slot) &&
                slot?.position === "ATK" &&
                !slot.hasAttacked &&
                !duel.winner;
              const isSelected = selectedAttacker === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={!canAttack}
                  onClick={() => handleSelectPlayerSlot(idx)}
                  className={`min-h-[126px] rounded-xl border p-2.5 flex flex-col items-center justify-center transition-all ${
                    isSelected
                      ? "border-[#B45309] bg-amber-50 ring-2 ring-amber-300 cursor-pointer"
                      : canAttack
                        ? "border-[#141416] bg-white hover:bg-[#F5F5F7] cursor-pointer"
                        : "border-dashed border-[#D4D4D8] bg-white opacity-80"
                  }`}
                >
                  {slot ? (
                    <>
                      <img
                        src={slot.card.imageSmall}
                        alt={slot.card.name}
                        className={`h-16 object-contain rounded ${
                          slot.position === "DEF" ? "rotate-90" : ""
                        }`}
                      />
                      <p className="text-[11px] font-bold text-[#141416] truncate w-full text-center mt-1">
                        {slot.card.name}
                      </p>
                      <p className="text-[10px] font-semibold text-[#52525B] tabular-nums">
                        {slot.position} · ATK {slot.card.atk + slot.atkBonus} / DEF{" "}
                        {slot.card.def}
                      </p>
                    </>
                  ) : (
                    <span className="text-[11px] text-[#B4B4BC]">Empty</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Player Hand */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs text-[#686870]">
          <span className="font-semibold text-[#141416]">
            {copy.duelYourHand} ({duel.playerHand.length})
          </span>
          <span className="tabular-nums">Deck: {duel.playerDeck.length}</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
          {duel.playerHand.map((card) => {
            const spellTrap = isSpellOrTrap(card);
            const canSummon =
              !duel.winner &&
              !duel.summonedThisTurn &&
              duel.playerField.some((s) => s === null);

            return (
              <div
                key={card.uid}
                className="rounded-xl border border-[#ECECEF] bg-white p-2 flex flex-col items-center gap-1.5"
              >
                <img
                  src={card.imageSmall}
                  alt={card.name}
                  className="h-24 object-contain rounded"
                />
                <p className="text-[11px] font-bold text-[#141416] truncate w-full text-center">
                  {card.name}
                </p>
                {!spellTrap && (
                  <p className="text-[10px] text-[#686870] tabular-nums">
                    ATK {card.atk} / DEF {card.def}
                  </p>
                )}

                {spellTrap ? (
                  <button
                    type="button"
                    disabled={Boolean(duel.winner)}
                    onClick={() =>
                      setDuel((prev) => playCardFromHand(prev, card.uid))
                    }
                    className="w-full py-1 rounded-lg bg-[#0066CC] text-white text-[11px] font-semibold hover:bg-blue-700 disabled:opacity-40 inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Zap className="w-3 h-3" />
                    <span>{copy.duelActivate}</span>
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-1 w-full">
                    <button
                      type="button"
                      disabled={!canSummon}
                      onClick={() =>
                        setDuel((prev) => playCardFromHand(prev, card.uid, "ATK"))
                      }
                      className="py-1 rounded-lg bg-[#141416] text-white text-[10px] font-semibold hover:bg-black disabled:opacity-35 inline-flex items-center justify-center gap-0.5 cursor-pointer"
                    >
                      <Swords className="w-2.5 h-2.5" />
                      {copy.duelSummonAtk}
                    </button>
                    <button
                      type="button"
                      disabled={!canSummon}
                      onClick={() =>
                        setDuel((prev) => playCardFromHand(prev, card.uid, "DEF"))
                      }
                      className="py-1 rounded-lg border border-[#E4E4E8] text-[#141416] text-[10px] font-semibold hover:bg-[#F5F5F7] disabled:opacity-35 inline-flex items-center justify-center gap-0.5 cursor-pointer"
                    >
                      <Shield className="w-2.5 h-2.5" />
                      {copy.duelSetDef}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Battle Log */}
      <div className="rounded-2xl border border-[#ECECEF] bg-white p-4 space-y-1.5">
        <p className="text-xs font-semibold text-[#8E8E95]">
          {copy.duelLogTitle}
        </p>
        <ul className="space-y-1 text-xs text-[#27272A]">
          {duel.logs.slice(0, 5).map((line, i) => (
            <li key={i} className={i === 0 ? "font-semibold text-[#141416]" : "text-[#686870]"}>
              {line}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
