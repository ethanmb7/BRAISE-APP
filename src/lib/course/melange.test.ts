import { describe, expect, it } from "vitest";
import { duesDuChapitre, melangeDuChapitre } from "./melange";
import { repetitions } from "@/lib/revision/entrelacer";
import { COURSE_REGISTRY, declicsOfChapter, getDeck } from "./registry";
import type { ChapterDef, ReviewCardState } from "./types";

const T0 = 1_800_000_000_000;
const DAY = 24 * 60 * 60 * 1000;

/** Un vrai chapitre du registre : le mélange n'a de sens que sur du contenu réel. */
const chapter = COURSE_REGISTRY.chapters.find((c) => c.declicIds.length > 1) as ChapterDef;
if (!chapter) throw new Error("aucun chapitre n'a deux Déclics");
const declics = declicsOfChapter(chapter);
const melange = (states: Record<string, ReviewCardState>, size?: number) =>
  melangeDuChapitre(chapter, declics, getDeck, states, T0, size);
const dues = (states: Record<string, ReviewCardState>) =>
  duesDuChapitre(chapter, declics, getDeck, states, T0);

/** Toutes les cartes du chapitre, dans l'ordre des Déclics puis des decks. */
const toutes = declics.flatMap((d) => {
  const deck = getDeck(d.deckId);
  return deck ? deck.cards.map((c) => ({ declicId: d.id, cardId: c.id })) : [];
});

/** Un état qui repousse une carte à plus tard. */
const plusTard = (cardId: string, dans: number): ReviewCardState =>
  ({
    cardId,
    review: { nextReviewAt: T0 + dans, interval: 1, ease: 2.5, repetitions: 1 },
  }) as unknown as ReviewCardState;
/** Un état échu depuis `depuis`. */
const echu = (cardId: string, depuis: number): ReviewCardState =>
  ({
    cardId,
    review: { nextReviewAt: T0 - depuis, interval: 1, ease: 2.5, repetitions: 1 },
  }) as unknown as ReviewCardState;

describe("la révision mélangée d'un chapitre", () => {
  it("prend des cartes de plusieurs Déclics, pas d'un seul", () => {
    const out = melange({});
    expect(out.length).toBeGreaterThan(1);
    expect(new Set(out.map((i) => i.def.id)).size).toBeGreaterThan(1);
  });

  it("ne pose jamais deux cartes du même Déclic l'une après l'autre", () => {
    const out = melange({});
    expect(repetitions(out, (i) => i.def.id)).toBe(0);
  });

  it("donne à chaque carte le Déclic et le deck d'où elle vient", () => {
    for (const i of melange({})) {
      expect(i.deck.declicId).toBe(i.def.id);
      expect(i.deck.cards.some((c) => c.id === i.card.id)).toBe(true);
    }
  });

  it("ne dépasse jamais la taille d'une série", () => {
    expect(melange({}, 4)).toHaveLength(4);
  });

  it("laisse de côté une carte qui n'est pas encore due", () => {
    const repoussees = Object.fromEntries(
      toutes.slice(0, 3).map((t) => [t.cardId, plusTard(t.cardId, 3 * DAY)]),
    );
    const sortis = new Set(melange(repoussees, 100).map((i) => i.card.id));
    for (const t of toutes.slice(0, 3)) expect(sortis.has(t.cardId)).toBe(false);
    expect(dues(repoussees)).toBe(toutes.length - 3);
  });

  it("rend d'abord les cartes les plus en retard quand il y en a trop", () => {
    // Une seule carte échue depuis longtemps, tout le reste repoussé sauf une : la série courte
    // doit contenir la plus ancienne, sinon elle ne reviendrait jamais.
    const vieille = toutes[toutes.length - 1];
    const states: Record<string, ReviewCardState> = {};
    for (const t of toutes) states[t.cardId] = echu(t.cardId, DAY);
    states[vieille.cardId] = echu(vieille.cardId, 40 * DAY);
    expect(melange(states, 1)[0].card.id).toBe(vieille.cardId);
  });

  it("ne rend rien quand tout le chapitre est à jour", () => {
    const states = Object.fromEntries(toutes.map((t) => [t.cardId, plusTard(t.cardId, 5 * DAY)]));
    expect(melange(states)).toEqual([]);
    expect(dues(states)).toBe(0);
  });

  it("compte toutes les cartes neuves comme dues, sans état enregistré", () => {
    expect(dues({})).toBe(toutes.length);
  });
});
