import { afterEach, describe, expect, it } from "vitest";

import { COURSE_REGISTRY, declicsOfChapter, getCourseChapter, visibleRegistry } from "./registry";
import { setDraftsShown } from "./drafts";

// La barrière de relecture : un Déclic que personne n'a lu ne doit pas arriver devant un élève.
// Les tests voient les brouillons par défaut (c'est le contenu qu'ils examinent) ; ici on referme.
afterEach(() => setDraftsShown(true));

describe("la barrière de relecture", () => {
  it("ne sert que les Déclics qu'un humain a validés", () => {
    setDraftsShown(false);
    const served = [...visibleRegistry().declics.values()];
    expect(served.every((d) => d.statut.etat === "valide")).toBe(true);
  });

  it("retire le deck de révision d'un Déclic non relu", () => {
    setDraftsShown(false);
    const { declics, decks } = visibleRegistry();
    for (const deck of decks.values()) {
      expect(declics.has(deck.declicId)).toBe(true);
    }
  });

  it("fait disparaître un chapitre dont plus aucun Déclic n'est relu", () => {
    setDraftsShown(false);
    // Tout le contenu d'aujourd'hui est en « non relu », donc l'application ne sert rien : c'est
    // exactement l'état voulu tant que personne n'a signé.
    expect(COURSE_REGISTRY.chapters.length).toBeGreaterThan(0);
    expect(visibleRegistry().chapters).toEqual([]);
    expect(getCourseChapter("M2-ARI")).toBeUndefined();
  });

  it("rend le contenu dès que l'interrupteur de développement est ouvert", () => {
    setDraftsShown(true);
    const chapter = getCourseChapter("M2-ARI");
    expect(chapter).toBeDefined();
    expect(declicsOfChapter(chapter!).length).toBeGreaterThan(0);
  });

  it("laisse COURSE_REGISTRY complet, pour course:check et les outils", () => {
    setDraftsShown(false);
    expect(COURSE_REGISTRY.declics.size).toBeGreaterThan(visibleRegistry().declics.size);
  });
});
