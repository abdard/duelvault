import { memo } from "react";
import { Plus } from "lucide-react";
import type { YgoCard } from "../lib/ygoApi";

interface CardTileProps {
  card: YgoCard;
  copies: number;
  onInspect: (card: YgoCard) => void;
  onQuickAdd: (card: YgoCard) => void;
}

export const CardTile = memo(function CardTile({
  card,
  copies,
  onInspect,
  onQuickAdd,
}: CardTileProps) {
  return (
    <div className="group rounded-2xl border border-[#ECECEF] bg-white p-2.5 hover:border-[#141416] transition-colors flex flex-col">
      <button
        type="button"
        onClick={() => onInspect(card)}
        className="relative aspect-[421/614] w-full rounded-lg overflow-hidden bg-[#F5F5F7] cursor-pointer"
      >
        {card.imageSmall && (
          <img
            src={card.imageSmall}
            alt={card.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-contain group-hover:scale-[1.02] transition-transform duration-200"
          />
        )}
        {copies > 0 && (
          <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-[#141416] text-white text-[10px] font-bold tabular-nums">
            x{copies}
          </span>
        )}
      </button>

      <div className="mt-2 flex items-start justify-between gap-1.5">
        <button
          type="button"
          onClick={() => onInspect(card)}
          className="text-left flex-1 min-w-0 cursor-pointer"
        >
          <p className="text-xs font-semibold text-[#141416] truncate">
            {card.name}
          </p>
          <p className="text-[11px] text-[#8E8E95] truncate mt-0.5">
            {card.type}
          </p>
        </button>

        <button
          type="button"
          disabled={copies >= 3}
          onClick={() => onQuickAdd(card)}
          aria-label={`Add ${card.name}`}
          className="w-7 h-7 rounded-lg bg-[#F5F5F7] hover:bg-[#141416] hover:text-white text-[#141416] disabled:opacity-35 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
});
