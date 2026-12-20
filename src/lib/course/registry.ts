// Loads the course content — every JSON file under src/content/courses/ — and indexes it. Adding a
// chapter, a Déclic or a deck is dropping a file in that folder; nothing here lists them by name.
//
// The three kinds of file are told apart by their shape, not their name: a chapter has `declicIds`,
// a Déclic has an `assessment`, a deck has a `declicId` and `cards` but no assessment.
import { buildRegistry, type CourseRegistry } from "./buildRegistry";
import { draftsShown } from "./drafts";
import type { ChapterDef, DeclicDef, ReviewDeckDef } from "./types";

export { buildRegistry, type CourseRegistry };

const FILES = import.meta.glob("../../content/courses/**/*.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;

export const COURSE_REGISTRY: CourseRegistry = buildRegistry(FILES);

if (COURSE_REGISTRY.errors.length > 0) {
  console.error("[course] contenu ignoré :\n" + COURSE_REGISTRY.errors.join("\n"));
}

/** Le registre amputé de tout ce qu'aucun humain n'a relu : un Déclic non validé disparaît, son
 *  deck de révision avec lui, et un chapitre dont il ne reste rien disparaît à son tour. C'est ce
 *  registre-là que l'application sert, jamais `COURSE_REGISTRY` — qui reste complet pour
 *  `course:check`, les tests et le mode développeur. */
function onlyReviewed(full: CourseRegistry): CourseRegistry {
  const declics = new Map([...full.declics].filter(([, d]) => d.statut?.etat === "valide"));
  const decks = new Map([...full.decks].filter(([, k]) => declics.has(k.declicId)));
  const chapters = full.chapters
    .map((c) => ({ ...c, declicIds: c.declicIds.filter((id) => declics.has(id)) }))
    .filter((c) => c.declicIds.length > 0);
  return { chapters, declics, decks, errors: full.errors };
}

const REVIEWED = onlyReviewed(COURSE_REGISTRY);

/** Un chapitre sans Déclic n'est pas un chapitre, c'est un plan : il existe pour que les exigences
 *  du programme aient un endroit où se poser avant qu'une ligne soit écrite, et `course:check` le
 *  suit. L'ouvrir ne montrerait rien. Il reste donc hors de l'application, brouillons compris. */
const DRAFTS: CourseRegistry = {
  ...COURSE_REGISTRY,
  chapters: COURSE_REGISTRY.chapters.filter((c) => c.declicIds.length > 0),
};

/** Ce que l'application a le droit de montrer maintenant. En production `draftsShown()` est figé à
 *  faux, donc cette fonction rend toujours le registre relu. */
export function visibleRegistry(): CourseRegistry {
  return draftsShown() ? DRAFTS : REVIEWED;
}

export function getCourseChapter(id: string | null | undefined): ChapterDef | undefined {
  return visibleRegistry().chapters.find((c) => c.id === id);
}

export function isCourseChapterId(id: string | null | undefined): boolean {
  return !!getCourseChapter(id);
}

export function courseChaptersOfSubject(subjectId: string): ChapterDef[] {
  return visibleRegistry().chapters.filter((c) => c.subjectId === subjectId);
}

export function getDeclic(id: string): DeclicDef | undefined {
  return visibleRegistry().declics.get(id);
}

export function declicsOfChapter(chapter: ChapterDef): DeclicDef[] {
  const { declics } = visibleRegistry();
  return chapter.declicIds.map((id) => declics.get(id)).filter((d): d is DeclicDef => !!d);
}

export function getDeck(id: string): ReviewDeckDef | undefined {
  return visibleRegistry().decks.get(id);
}

/** Le chapitre qui tient ce Déclic. Une carte de Réviser ne connaît que l'id du Déclic d'où elle
 *  vient : pour rouvrir le Déclic il faut d'abord le chapitre qui le porte, puisque c'est lui que
 *  l'application ouvre. */
export function chapterOfDeclic(declicId: string): ChapterDef | undefined {
  return visibleRegistry().chapters.find((c) => c.declicIds.includes(declicId));
}
