import { chapterOfDeclic, getDeclic } from "@/lib/course/registry";

/** Ce qu'il faut pour rouvrir un Déclic depuis le récap d'une série : son titre, à écrire sur le
 *  bouton, et le chapitre à ouvrir, puisque c'est le chapitre que l'application sait ouvrir. */
export type DeclicToRevisit = {
  declicId: string;
  chapterId: string;
  subjectId: string;
  title: string;
};

/**
 * Le Déclic à reproposer après une série, à partir des Déclics d'où venaient les cartes ratées.
 *
 * Un seul, jamais une liste : une liste de ce qui a raté se lit comme un bulletin, et Braise n'en
 * fait pas. Celui qui revient le plus souvent est celui où ça a glissé, et en cas d'égalité c'est
 * le premier raté — l'ordre de la série est l'ordre du cours, donc c'est le plus en amont, celui
 * qui explique peut-être les autres.
 *
 * Rend `null` si aucune carte ratée ne venait d'un Déclic, ou si le Déclic n'est plus visible :
 * mieux vaut pas de bouton qu'un bouton qui n'ouvre rien.
 */
export function declicToRevisit(missed: string[]): DeclicToRevisit | null {
  if (missed.length === 0) return null;
  const counts = new Map<string, number>();
  for (const id of missed) counts.set(id, (counts.get(id) ?? 0) + 1);

  let best: string | null = null;
  let bestCount = 0;
  // `missed` est parcouru dans son ordre, pas celui de la table : à égalité, le premier raté gagne.
  for (const id of missed) {
    const n = counts.get(id) ?? 0;
    if (n > bestCount) {
      best = id;
      bestCount = n;
    }
  }
  if (!best) return null;

  const def = getDeclic(best);
  const chapter = chapterOfDeclic(best);
  if (!def || !chapter) return null;
  return {
    declicId: best,
    chapterId: chapter.id,
    subjectId: chapter.subjectId,
    title: def.title,
  };
}
