import { describe, expect, it } from "vitest";
import {
  addCardToDeck,
  countDeckCards,
  exportDeckToYdk,
  getBanlistWarnings,
  getDeckTotalPriceUsd,
  getMainDeckRatios,
  isExtraDeckCard,
  parseYdkText,
  removeCardFromDeck,
  type DeckState,
} from "./deckEngine";
import {
  attackWithMonster,
  createDuelState,
  endPlayerTurnAndRunAi,
  playCardFromHand,
} from "./duelEngine";
import { DUEL_COPY } from "./i18n";
import type { YgoCard } from "./ygoApi";

const blueEyes: YgoCard = {
  id: 89631139,
  name: "Blue-Eyes White Dragon",
  type: "Normal Monster",
  frameType: "normal",
  desc: "Legendary dragon",
  atk: 3000,
  def: 2500,
  race: "Dragon",
  attribute: "LIGHT",
  priceUsd: 2.5,
  imageSmall: "",
  imageFull: "",
};

const potOfGreed: YgoCard = {
  id: 55144522,
  name: "Pot of Greed",
  type: "Spell Card",
  frameType: "spell",
  desc: "Draw 2 cards",
  race: "Normal",
  banTcg: "Banned",
  priceUsd: 4.0,
  imageSmall: "",
  imageFull: "",
};

const accesscode: YgoCard = {
  id: 86066372,
  name: "Accesscode Talker",
  type: "Link Monster",
  frameType: "link",
  desc: "Link monster",
  race: "Cyberse",
  attribute: "DARK",
  priceUsd: 15.0,
  imageSmall: "",
  imageFull: "",
};

describe("DuelVault deck engine & .ydk parser", () => {
  it("routes Extra Deck cards separately, enforces max 3 copies, and detects banlist warnings", () => {
    expect(isExtraDeckCard(blueEyes)).toBe(false);
    expect(isExtraDeckCard(accesscode)).toBe(true);

    let deck: DeckState = { main: [], extra: [] };
    deck = addCardToDeck(deck, blueEyes);
    deck = addCardToDeck(deck, blueEyes);
    deck = addCardToDeck(deck, blueEyes);
    deck = addCardToDeck(deck, blueEyes);
    deck = addCardToDeck(deck, potOfGreed);
    deck = addCardToDeck(deck, accesscode);

    expect(countDeckCards(deck.main)).toBe(4);
    expect(countDeckCards(deck.extra)).toBe(1);
    expect(getDeckTotalPriceUsd(deck)).toBe(26.5);
    expect(getBanlistWarnings(deck).length).toBe(1);

    deck = removeCardFromDeck(deck, blueEyes.id);
    expect(countDeckCards(deck.main)).toBe(3);
  });

  it("exports and parses .ydk deck format cleanly", () => {
    let deck: DeckState = { main: [], extra: [] };
    deck = addCardToDeck(deck, blueEyes);
    deck = addCardToDeck(deck, accesscode);

    const ydk = exportDeckToYdk(deck);
    const parsed = parseYdkText(ydk);
    expect(parsed.mainIds).toEqual([89631139]);
    expect(parsed.extraIds).toEqual([86066372]);
    expect(getMainDeckRatios(deck.main).monsters).toBe(1);
  });
});

describe("DuelVault playable mini duel engine", () => {
  it("summons a monster, attacks directly, and executes AI turn", () => {
    let state = createDuelState([]);
    expect(state.playerLp).toBe(4000);
    expect(state.playerHand.length).toBe(4);

    const firstMonster = state.playerHand.find(
      (c) => c.frameType !== "spell" && c.frameType !== "trap"
    );
    if (firstMonster) {
      state = playCardFromHand(state, firstMonster.uid, "ATK");
      expect(state.playerField[0]?.card.uid).toBe(firstMonster.uid);
      state = attackWithMonster(state, 0, "DIRECT");
      expect(state.aiLp).toBe(4000 - firstMonster.atk);
    }

    const nextTurn = endPlayerTurnAndRunAi(state);
    expect(nextTurn.turn).toBe(2);
  });

  it("keeps ID and EN keys synchronized", () => {
    expect(Object.keys(DUEL_COPY.id).sort()).toEqual(
      Object.keys(DUEL_COPY.en).sort()
    );
  });
});
