import type { DeckCardEntry } from "./deckEngine";

export interface DuelCard {
  uid: string;
  id: number;
  name: string;
  frameType: string;
  atk: number;
  def: number;
  imageSmall: string;
}

export interface FieldMonster {
  card: DuelCard;
  position: "ATK" | "DEF";
  hasAttacked: boolean;
  atkBonus: number;
}

export interface DuelState {
  turn: number;
  phase: "MAIN" | "BATTLE";
  winner: "PLAYER" | "AI" | null;
  playerLp: number;
  aiLp: number;
  playerDeck: DuelCard[];
  playerHand: DuelCard[];
  playerField: Array<FieldMonster | null>; // 3 Speed Duel slots
  aiDeck: DuelCard[];
  aiHand: DuelCard[];
  aiField: Array<FieldMonster | null>; // 3 Speed Duel slots
  summonedThisTurn: boolean;
  logs: string[];
}

export const STARTING_LP = 4000;

// Built-in Speed Duel Starter Pool so anyone can play immediately without building 40 cards first
const BUILTIN_STARTER_CARDS: Omit<DuelCard, "uid">[] = [
  { id: 89631139, name: "Blue-Eyes White Dragon", frameType: "normal", atk: 3000, def: 2500, imageSmall: "https://images.ygoprodeck.com/images/cards_small/89631139.jpg" },
  { id: 46986414, name: "Dark Magician", frameType: "normal", atk: 2500, def: 2100, imageSmall: "https://images.ygoprodeck.com/images/cards_small/46986414.jpg" },
  { id: 74677422, name: "Red-Eyes Black Dragon", frameType: "normal", atk: 2400, def: 2000, imageSmall: "https://images.ygoprodeck.com/images/cards_small/74677422.jpg" },
  { id: 70781052, name: "Summoned Skull", frameType: "normal", atk: 2500, def: 1200, imageSmall: "https://images.ygoprodeck.com/images/cards_small/70781052.jpg" },
  { id: 38033121, name: "Dark Magician Girl", frameType: "effect", atk: 2000, def: 1700, imageSmall: "https://images.ygoprodeck.com/images/cards_small/38033121.jpg" },
  { id: 70095154, name: "Cyber Dragon", frameType: "effect", atk: 2100, def: 1600, imageSmall: "https://images.ygoprodeck.com/images/cards_small/70095154.jpg" },
  { id: 17985575, name: "Lord of D.", frameType: "effect", atk: 1200, def: 1100, imageSmall: "https://images.ygoprodeck.com/images/cards_small/17985575.jpg" },
  { id: 15025844, name: "Mystical Elf", frameType: "normal", atk: 800, def: 2000, imageSmall: "https://images.ygoprodeck.com/images/cards_small/15025844.jpg" },
  { id: 5053103, name: "Battle Ox", frameType: "normal", atk: 1700, def: 1000, imageSmall: "https://images.ygoprodeck.com/images/cards_small/5053103.jpg" },
  { id: 6368038, name: "Gaia The Fierce Knight", frameType: "normal", atk: 2300, def: 2100, imageSmall: "https://images.ygoprodeck.com/images/cards_small/6368038.jpg" },
  { id: 55144522, name: "Pot of Greed", frameType: "spell", atk: 0, def: 0, imageSmall: "https://images.ygoprodeck.com/images/cards_small/55144522.jpg" },
  { id: 12580477, name: "Raigeki", frameType: "spell", atk: 0, def: 0, imageSmall: "https://images.ygoprodeck.com/images/cards_small/12580477.jpg" },
  { id: 44095762, name: "Mirror Force", frameType: "trap", atk: 0, def: 0, imageSmall: "https://images.ygoprodeck.com/images/cards_small/44095762.jpg" },
  { id: 5318639, name: "Mystical Space Typhoon", frameType: "spell", atk: 0, def: 0, imageSmall: "https://images.ygoprodeck.com/images/cards_small/5318639.jpg" },
  { id: 73134081, name: "Monster Reborn", frameType: "spell", atk: 0, def: 0, imageSmall: "https://images.ygoprodeck.com/images/cards_small/83764718.jpg" },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDuelDeck(entries: DeckCardEntry[], prefix: string): DuelCard[] {
  const list: DuelCard[] = [];
  let seq = 0;

  if (entries.length >= 4) {
    for (const e of entries) {
      for (let i = 0; i < e.count; i++) {
        list.push({
          uid: `${prefix}-${seq++}`,
          id: e.id,
          name: e.name,
          frameType: e.frameType,
          atk: e.atk ?? 1500,
          def: e.def ?? 1200,
          imageSmall: e.imageSmall,
        });
      }
    }
  }

  // Pad with starter cards if player deck has fewer than 12 cards
  while (list.length < 15) {
    const base = BUILTIN_STARTER_CARDS[list.length % BUILTIN_STARTER_CARDS.length];
    list.push({ ...base, uid: `${prefix}-s-${seq++}` });
  }

  return shuffle(list);
}

export function isSpellOrTrap(card: DuelCard): boolean {
  const f = card.frameType.toLowerCase();
  return f === "spell" || f === "trap";
}

export function createDuelState(playerDeckEntries: DeckCardEntry[]): DuelState {
  const playerDeck = buildDuelDeck(playerDeckEntries, "p");
  const aiDeck = buildDuelDeck([], "ai");

  const playerHand = playerDeck.splice(0, 4);
  const aiHand = aiDeck.splice(0, 4);

  return {
    turn: 1,
    phase: "MAIN",
    winner: null,
    playerLp: STARTING_LP,
    aiLp: STARTING_LP,
    playerDeck,
    playerHand,
    playerField: [null, null, null],
    aiDeck,
    aiHand,
    aiField: [null, null, null],
    summonedThisTurn: false,
    logs: ["Duel dimulai! LP 4000 vs 4000. Giliran kamu (Turn 1)."],
  };
}

export function playCardFromHand(
  state: DuelState,
  uid: string,
  position: "ATK" | "DEF" = "ATK"
): DuelState {
  if (state.winner) return state;
  const idx = state.playerHand.findIndex((c) => c.uid === uid);
  if (idx === -1) return state;
  const card = state.playerHand[idx];

  // Spell / Trap instant effect
  if (isSpellOrTrap(card)) {
    const nextHand = state.playerHand.filter((c) => c.uid !== uid);
    const nextDeck = [...state.playerDeck];
    let nextAiLp = state.aiLp;
    let nextPlayerField = [...state.playerField];
    let logMsg = "";

    if (card.name.toLowerCase().includes("pot") || card.name.toLowerCase().includes("reborn")) {
      const drawn = nextDeck.splice(0, 1);
      if (drawn[0]) nextHand.push(drawn[0]);
      logMsg = `Kamu mengaktifkan ${card.name} (+1 kartu dari deck).`;
    } else if (card.name.toLowerCase().includes("raigeki")) {
      logMsg = `Kamu mengaktifkan ${card.name}! Semua monster lawan hancur!`;
      return {
        ...state,
        playerHand: nextHand,
        aiField: [null, null, null],
        logs: [logMsg, ...state.logs].slice(0, 12),
      };
    } else {
      nextAiLp = Math.max(0, state.aiLp - 400);
      nextPlayerField = state.playerField.map((m) =>
        m ? { ...m, atkBonus: m.atkBonus + 300 } : null
      );
      logMsg = `Kamu mengaktifkan ${card.name}: -400 LP lawan & +300 ATK monster kamu.`;
    }

    return {
      ...state,
      playerHand: nextHand,
      playerDeck: nextDeck,
      playerField: nextPlayerField,
      aiLp: nextAiLp,
      winner: nextAiLp <= 0 ? "PLAYER" : state.winner,
      logs: [logMsg, ...state.logs].slice(0, 12),
    };
  }

  // Monster summon (1 per turn, max 3 slots)
  if (state.summonedThisTurn) return state;
  const emptySlot = state.playerField.findIndex((s) => s === null);
  if (emptySlot === -1) return state;

  const nextField = [...state.playerField];
  nextField[emptySlot] = {
    card,
    position,
    hasAttacked: false,
    atkBonus: 0,
  };

  return {
    ...state,
    playerHand: state.playerHand.filter((c) => c.uid !== uid),
    playerField: nextField,
    summonedThisTurn: true,
    logs: [
      `Kamu memanggil ${card.name} (${position}, ATK ${card.atk}).`,
      ...state.logs,
    ].slice(0, 12),
  };
}

export function attackWithMonster(
  state: DuelState,
  attackerSlot: number,
  targetSlot: number | "DIRECT"
): DuelState {
  if (state.winner) return state;
  const attacker = state.playerField[attackerSlot];
  if (!attacker || attacker.position !== "ATK" || attacker.hasAttacked) {
    return state;
  }

  const attackerAtk = attacker.card.atk + attacker.atkBonus;
  const nextPlayerField = [...state.playerField];
  const nextAiField = [...state.aiField];
  let nextPlayerLp = state.playerLp;
  let nextAiLp = state.aiLp;
  let logMsg = "";

  const aiHasMonsters = nextAiField.some((m) => m !== null);

  if (targetSlot === "DIRECT") {
    if (aiHasMonsters) return state;
    nextAiLp = Math.max(0, state.aiLp - attackerAtk);
    nextPlayerField[attackerSlot] = { ...attacker, hasAttacked: true };
    logMsg = `${attacker.card.name} menyerang langsung! Lawan -${attackerAtk} LP.`;
  } else {
    const defender = nextAiField[targetSlot];
    if (!defender) return state;

    const defStat =
      defender.position === "ATK"
        ? defender.card.atk + defender.atkBonus
        : defender.card.def;

    nextPlayerField[attackerSlot] = { ...attacker, hasAttacked: true };

    if (attackerAtk > defStat) {
      nextAiField[targetSlot] = null;
      const dmg = defender.position === "ATK" ? attackerAtk - defStat : 0;
      nextAiLp = Math.max(0, state.aiLp - dmg);
      logMsg = `${attacker.card.name} menghancurkan ${defender.card.name}${
        dmg > 0 ? ` (-${dmg} LP lawan)` : ""
      }!`;
    } else if (attackerAtk < defStat) {
      const dmg = defStat - attackerAtk;
      nextPlayerLp = Math.max(0, state.playerLp - dmg);
      if (defender.position === "ATK") {
        nextPlayerField[attackerSlot] = null;
      }
      logMsg = `${attacker.card.name} kalah melawan ${defender.card.name} (Kamu -${dmg} LP).`;
    } else {
      if (defender.position === "ATK") {
        nextPlayerField[attackerSlot] = null;
        nextAiField[targetSlot] = null;
        logMsg = `${attacker.card.name} & ${defender.card.name} sama-sama hancur!`;
      } else {
        logMsg = `Serangan ${attacker.card.name} tertahan pertahanan ${defender.card.name}.`;
      }
    }
  }

  const winner =
    nextAiLp <= 0 ? "PLAYER" : nextPlayerLp <= 0 ? "AI" : null;

  return {
    ...state,
    playerField: nextPlayerField,
    aiField: nextAiField,
    playerLp: nextPlayerLp,
    aiLp: nextAiLp,
    winner,
    logs: [logMsg, ...state.logs].slice(0, 12),
  };
}

export function endPlayerTurnAndRunAi(state: DuelState): DuelState {
  if (state.winner) return state;

  const logs = [...state.logs];
  const aiDeck = [...state.aiDeck];
  const aiHand = [...state.aiHand];
  const aiField = state.aiField.map((m) =>
    m ? { ...m, hasAttacked: false } : null
  );
  const playerField = [...state.playerField];
  let playerLp = state.playerLp;
  let aiLp = state.aiLp;

  // AI draws 1
  if (aiDeck.length > 0) {
    aiHand.push(aiDeck.shift()!);
  }

  // AI summons strongest monster from hand if empty slot exists
  const emptyAiSlot = aiField.findIndex((s) => s === null);
  if (emptyAiSlot !== -1) {
    const monsterCandidates = aiHand
      .filter((c) => !isSpellOrTrap(c))
      .sort((a, b) => b.atk - a.atk);
    const best = monsterCandidates[0];
    if (best) {
      aiField[emptyAiSlot] = {
        card: best,
        position: "ATK",
        hasAttacked: false,
        atkBonus: 0,
      };
      const rmIdx = aiHand.findIndex((c) => c.uid === best.uid);
      if (rmIdx !== -1) aiHand.splice(rmIdx, 1);
      logs.unshift(`AI memanggil ${best.name} (ATK ${best.atk}).`);
    }
  }

  // AI battles with each ATK monster
  for (let i = 0; i < aiField.length; i++) {
    const attacker = aiField[i];
    if (!attacker || attacker.position !== "ATK" || playerLp <= 0) continue;

    const atkVal = attacker.card.atk + attacker.atkBonus;
    const playerTargets = playerField
      .map((m, slot) => ({ m, slot }))
      .filter((x): x is { m: FieldMonster; slot: number } => x.m !== null);

    if (playerTargets.length === 0) {
      playerLp = Math.max(0, playerLp - atkVal);
      logs.unshift(`AI ${attacker.card.name} menyerang langsung (-${atkVal} LP)!`);
    } else {
      // Attack weakest beatable monster
      const beatable = playerTargets
        .filter((t) => {
          const stat =
            t.m.position === "ATK" ? t.m.card.atk + t.m.atkBonus : t.m.card.def;
          return atkVal > stat;
        })
        .sort((a, b) => a.m.card.atk - b.m.card.atk);

      if (beatable[0]) {
        const t = beatable[0];
        const defStat =
          t.m.position === "ATK" ? t.m.card.atk + t.m.atkBonus : t.m.card.def;
        playerField[t.slot] = null;
        const dmg = t.m.position === "ATK" ? atkVal - defStat : 0;
        playerLp = Math.max(0, playerLp - dmg);
        logs.unshift(
          `AI ${attacker.card.name} menghancurkan ${t.m.card.name}${
            dmg > 0 ? ` (Kamu -${dmg} LP)` : ""
          }.`
        );
      }
    }
  }

  // Start next Player turn: draw 1 & reset attack flags
  const playerDeck = [...state.playerDeck];
  const playerHand = [...state.playerHand];
  if (playerLp > 0 && playerDeck.length > 0) {
    playerHand.push(playerDeck.shift()!);
  }

  const resetPlayerField = playerField.map((m) =>
    m ? { ...m, hasAttacked: false } : null
  );

  const winner = playerLp <= 0 ? "AI" : aiLp <= 0 ? "PLAYER" : null;

  return {
    turn: state.turn + 1,
    phase: "MAIN",
    winner,
    playerLp,
    aiLp,
    playerDeck,
    playerHand,
    playerField: resetPlayerField,
    aiDeck,
    aiHand,
    aiField,
    summonedThisTurn: false,
    logs: logs.slice(0, 12),
  };
}
