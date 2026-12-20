// La révision mélangée d'un chapitre.
//
// Jusqu'ici un chapitre ne se révisait qu'un Déclic à la fois : toutes les cartes d'une notion,
// puis toutes celles de la suivante. C'est de l'entraînement, pas de la révision — à la deuxième
// carte, l'élève sait déjà de quoi on parle, et la seule chose qu'il ne travaille plus est
// justement celle qui lui manquera devant un contrôle : reconnaître la notion avant de répondre.
//
// Le mélange ne change rien aux cartes ni à leur planification. Il change l'ordre, et quelles
// cartes se retrouvent dans la même série. Tout est pur : rien ici ne lit ni n'écrit l'état.
import { entrelacer } from "@/lib/revision/entrelacer";
import { isReviewDue, nextReviewAt } from "./review";
import type { ChapterDef, DeclicDef, ReviewCardState, ReviewDeckDef, ReviewItem } from "./types";

/** Une série mélangée, jamais une bibliothèque : ce qui tient en une fois. */
export const MELANGE_SIZE = 12;

/**
 * Les cartes du chapitre à revoir maintenant, mélangées pour que deux notions ne se suivent pas.
 *
 * Les plus en retard d'abord, puis celles jamais vues : un chapitre qui a plus de cartes dues que
 * la taille d'une série doit rendre les plus anciennes, sinon elles ne reviennent jamais.
 */
export function melangeDuChapitre(
  chapter: ChapterDef,
  declics: DeclicDef[],
  deckOf: (id: string) => ReviewDeckDef | undefined,
  states: Record<string, ReviewCardState>,
  now: number,
  size = MELANGE_SIZE,
): ReviewItem[] {
  const dus: ReviewItem[] = [];
  for (const id of chapter.declicIds) {
    const def = declics.find((d) => d.id === id);
    const deck = def ? deckOf(def.deckId) : undefined;
    if (!def || !deck) continue;
    for (const card of deck.cards) {
      if (isReviewDue(states[card.id], now)) dus.push({ def, deck, card });
    }
  }
  // Une carte jamais vue n'a pas d'échéance : elle passe après celles qui en ont une dépassée,
  // parce qu'une carte oubliée depuis longtemps est plus urgente qu'une carte neuve.
  const echeance = (i: ReviewItem) => nextReviewAt(states[i.card.id]) ?? Infinity;
  const choisies = [...dus]
    .sort((a, b) => echeance(a) - echeance(b) || a.card.id.localeCompare(b.card.id))
    .slice(0, size);
  return entrelacer(choisies, (i) => i.def.id);
}

/** Combien de cartes du chapitre attendent, tous Déclics confondus. */
export function duesDuChapitre(
  chapter: ChapterDef,
  declics: DeclicDef[],
  deckOf: (id: string) => ReviewDeckDef | undefined,
  states: Record<string, ReviewCardState>,
  now: number,
): number {
  let n = 0;
  for (const id of chapter.declicIds) {
    const def = declics.find((d) => d.id === id);
    const deck = def ? deckOf(def.deckId) : undefined;
    if (!def || !deck) continue;
    for (const card of deck.cards) if (isReviewDue(states[card.id], now)) n++;
  }
  return n;
}
