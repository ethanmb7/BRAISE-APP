import type { Flashcard } from "@/types";

/**
 * Ce qu'une carte fait travailler, au grain qui compte pour l'ordre d'une série.
 *
 * Pour une carte de Déclic, c'est le Déclic : c'est lui qui porte une notion et une seule. Pour une
 * carte de l'ancien jeu, c'est son thème, puis son chapitre — le plus fin dont on dispose. L'id de
 * la carte en dernier recours : deux cartes sans rien de commun ne doivent pas se retrouver
 * rangées ensemble par défaut, ce qui les collerait l'une à l'autre dans la série.
 */
export function notionOf(card: Flashcard): string {
  return card.course?.declicId ?? card.topic ?? card.chapterId ?? card.id;
}
