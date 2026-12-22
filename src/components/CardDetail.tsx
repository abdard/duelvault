import { useState } from "react";
import { ArrowLeft, Check, Link2, Minus, Plus } from "lucide-react";
import type { YgoCard } from "../lib/ygoApi";
import type { DuelCopy } from "../lib/i18n";
import { MAX_COPIES } from "../lib/deckEngine";

interface CardDetailProps {
  card: YgoCard;
  copies: number;
  copy: DuelCopy;
  onBack: () => void;
  onAdd: (card: YgoCard) => void;
  onRemove: (cardId: number) => void;
  onSelectArchetype: (archetype: string) => void;
}

export function CardDetail({
  card,
  copies,
  copy,
  onBack,
  onAdd,
  onRemove,
  onSelectArchetype,
}: CardDetailProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  return (
    <article className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#686870] hover:text-[#141416] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{copy.back}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-2 rounded-xl border border-[#E4E4E8] bg-white text-xs font-semibold text-[#141416] hover:bg-[#F5F5F7] inline-flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>{copy.copied}</span>
              </>
            ) : (
              <>
                <Link2 className="w-3.5 h-3.5" />
                <span>{copy.copyLink}</span>
              </>
            )}
          </button>

          {copies > 0 && (
            <button
              type="button"
              onClick={() => onRemove(card.id)}
              aria-label="Remove copy"
              className="w-9 h-9 rounded-xl border border-[#E4E4E8] flex items-center justify-center text-[#141416] hover:bg-[#F5F5F7] cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            disabled={copies >= MAX_COPIES}
            onClick={() => onAdd(card)}
            className="px-4 py-2 rounded-xl bg-[#141416] text-white text-xs font-semibold hover:bg-black disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>
              {copies >= MAX_COPIES
                ? copy.maxReached
                : copies > 0
                  ? `${copy.addToDeck} (${copies}/3)`
                  : copy.addToDeck}
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-4 flex justify-center">
          <img
            src={card.imageFull}
            alt={card.name}
            className="w-full max-w-[300px] rounded-xl shadow-md"
          />
        </div>

        <div className="md:col-span-8 space-y-6">
          <div>
            <p className="text-xs text-[#8E8E95] tabular-nums">#{card.id}</p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141416] mt-1">
              {card.name}
            </h1>
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              <span className="px-2.5 py-0.5 rounded-md bg-[#F5F5F7] text-xs font-semibold text-[#141416]">
                {card.type}
              </span>
              {card.attribute && (
                <span className="px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
                  {card.attribute}
                </span>
              )}
              {card.archetype && (
                <button
                  type="button"
                  onClick={() => onSelectArchetype(card.archetype!)}
                  className="px-2.5 py-0.5 rounded-md bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs font-semibold cursor-pointer"
                >
                  {card.archetype}
                </button>
              )}
              {card.banTcg && (
                <span className="px-2.5 py-0.5 rounded-md bg-rose-50 text-rose-800 border border-rose-200 text-xs font-semibold">
                  TCG: {card.banTcg}
                </span>
              )}
              {card.banOcg && (
                <span className="px-2.5 py-0.5 rounded-md bg-rose-50 text-rose-800 border border-rose-200 text-xs font-semibold">
                  OCG: {card.banOcg}
                </span>
              )}
            </div>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-[#ECECEF] py-4 text-sm">
            <div>
              <dt className="text-xs text-[#8E8E95]">Race / Type</dt>
              <dd className="font-semibold text-[#141416] mt-0.5">
                {card.race}
              </dd>
            </div>
            {card.level !== undefined && (
              <div>
                <dt className="text-xs text-[#8E8E95]">Level / Rank</dt>
                <dd className="font-semibold text-[#141416] mt-0.5 tabular-nums">
                  {card.level}
                </dd>
              </div>
            )}
            {card.linkval !== undefined && (
              <div>
                <dt className="text-xs text-[#8E8E95]">Link</dt>
                <dd className="font-semibold text-[#141416] mt-0.5 tabular-nums">
                  LINK-{card.linkval}
                </dd>
              </div>
            )}
            {card.atk !== undefined && (
              <div>
                <dt className="text-xs text-[#8E8E95]">ATK / DEF</dt>
                <dd className="font-semibold text-[#141416] mt-0.5 tabular-nums">
                  {card.atk}
                  {card.def !== undefined ? ` / ${card.def}` : ""}
                </dd>
              </div>
            )}
            {card.priceUsd > 0 && (
              <div>
                <dt className="text-xs text-[#8E8E95]">{copy.marketPrice}</dt>
                <dd className="font-semibold text-emerald-700 mt-0.5 tabular-nums">
                  ${card.priceUsd.toFixed(2)}
                </dd>
              </div>
            )}
          </dl>

          <div className="max-w-[66ch]">
            <h2 className="text-xs font-semibold text-[#8E8E95] mb-1.5">
              {copy.cardEffect}
            </h2>
            <p className="text-[15px] text-[#27272A] leading-[1.75] whitespace-pre-wrap">
              {card.desc}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
