import { describe, expect, it } from "vitest";
import {
  addCardToDeck,
  countDeckCards,
  exportDeckToYdk,
  getMainDeckRatios,
  isExtraDeckCard,
  removeCardFromDeck,
  type DeckState,
} from "./deckEngine";
import { DUEL_COPY } from "./i18n";
import type { YgoCard } from "./ygoApi";

const blueEyes: YgoCard = {
  id: 89631139,
  name: "Blue-Eyes White Dragon",
  type: "Normal Monster",
  frameType: "normal",
  desc: "Legendary dragon",
  race: "Dragon",
  attribute: "LIGHT",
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
  imageSmall: "",
  imageFull: "",
};

describe("DuelVault deck engine", () => {
  it("routes Extra Deck cards separately and enforces max 3 copies", () => {
    expect(isExtraDeckCard(blueEyes)).toBe(false);
    expect(isExtraDeckCard(accesscode)).toBe(true);

    let deck: DeckState = { main: [], extra: [] };
    deck = addCardToDeck(deck, blueEyes);
    deck = addCardToDeck(deck, blueEyes);
    deck = addCardToDeck(deck, blueEyes);
    deck = addCardToDeck(deck, blueEyes); // 4th ignored
    deck = addCardToDeck(deck, accesscode);

    expect(countDeckCards(deck.main)).toBe(3);
    expect(countDeckCards(deck.extra)).toBe(1);

    deck = removeCardFromDeck(deck, blueEyes.id);
    expect(countDeckCards(deck.main)).toBe(2);
  });

  it("computes ratios and exports valid .ydk format", () => {
    let deck: DeckState = { main: [], extra: [] };
    deck = addCardToDeck(deck, blueEyes);
    deck = addCardToDeck(deck, accesscode);

    expect(getMainDeckRatios(deck.main)).toEqual({
      monsters: 1,
      spells: 0,
      traps: 0,
    });

    const ydk = exportDeckToYdk(deck);
    expect(ydk).toContain("#main\n89631139");
    expect(ydk).toContain("#extra\n86066372");
  });

  it("keeps ID and EN keys synchronized", () => {
    expect(Object.keys(DUEL_COPY.id).sort()).toEqual(
      Object.keys(DUEL_COPY.en).sort()
    );
  });
});
