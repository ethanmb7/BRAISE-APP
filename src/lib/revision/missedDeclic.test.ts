import { describe, expect, it } from "vitest";
import { declicToRevisit } from "./missedDeclic";
import { COURSE_REGISTRY } from "@/lib/course/registry";

/** Deux Déclics réels du registre : le test parle du vrai contenu, pas d'un faux. */
const chapter = COURSE_REGISTRY.chapters.find((c) => c.declicIds.length >= 2);
if (!chapter) throw new Error("aucun chapitre n'a deux Déclics");
const [A, B] = chapter.declicIds;

describe("declicToRevisit", () => {
  it("ne propose rien quand rien n'a raté", () => {
    expect(declicToRevisit([])).toBeNull();
  });

  it("propose le Déclic d'où venait la carte ratée", () => {
    const d = declicToRevisit([A]);
    expect(d?.declicId).toBe(A);
    expect(d?.chapterId).toBe(chapter.id);
    expect(d?.subjectId).toBe(chapter.subjectId);
    expect(d?.title).toBeTruthy();
  });

  it("propose celui qui revient le plus souvent", () => {
    expect(declicToRevisit([A, B, B])?.declicId).toBe(B);
  });

  it("à égalité, propose le premier raté, qui est le plus en amont du cours", () => {
    expect(declicToRevisit([B, A, B, A])?.declicId).toBe(B);
    expect(declicToRevisit([A, B, A, B])?.declicId).toBe(A);
  });

  it("ne propose rien pour un Déclic qui n'existe pas, plutôt qu'un bouton qui n'ouvre rien", () => {
    expect(declicToRevisit(["M2-XXX-D99"])).toBeNull();
  });

  it("ignore un Déclic inconnu même s'il est le plus raté", () => {
    // Le plus fréquent est introuvable : on ne retombe pas sur le suivant, on ne propose rien.
    // Proposer autre chose que ce qui a le plus glissé serait mentir sur la raison du bouton.
    expect(declicToRevisit(["M2-XXX-D99", "M2-XXX-D99", A])).toBeNull();
  });
});
