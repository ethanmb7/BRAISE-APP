import { useMemo } from "react";
import { visibleRegistry } from "./registry";
import { useDraftsShown } from "./drafts";
import { courseMastery, type CourseMastery } from "./mastery";
import { useCourseProgress } from "./useCourseProgress";

/** The course cards as Aura reads cards, re-computed when the course progress changes. Only the
 *  Déclics a human has reviewed count — a draft has no business in anyone's Aura. */
export function useCourseMastery(): CourseMastery {
  const progress = useCourseProgress();
  const drafts = useDraftsShown();
  return useMemo(() => {
    const { chapters, declics, decks } = visibleRegistry();
    return courseMastery({ chapters, declics, decks }, progress);
    // `drafts` n'est pas lu ici : il est dans les dépendances parce que c'est lui qui change ce
    // que `visibleRegistry()` rend.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress, drafts]);
}
