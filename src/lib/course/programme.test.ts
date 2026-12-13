import { describe, expect, it } from "vitest";

import { horsExtrait } from "./programme";
import type { ChapterDef, DeclicDef } from "./types";

const chapitre: ChapterDef = {
  id: "T9-ESS",
  subjectId: "maths",
  level: "seconde",
  title: "Essai",
  source: {
    authority: "a",
    programme: "p",
    applicationYear: "2026",
    bulletin: "b",
    nor: "n",
    path: ["x"],
    cadre: "Toute autre utilisation est hors programme.",
  },
  mappings: [
    {
      id: "A",
      codeOfficiel: "T-C1",
      requirement: "r",
      extrait: "Ensemble ℝ des nombres réels, droite numérique.",
      type: "direct",
    },
    {
      id: "B",
      codeOfficiel: "T-C5",
      requirement: "r",
      extrait: "Ensemble 𝔻 des nombres décimaux. Encadrement décimal.",
      type: "direct",
    },
  ],
  misconceptions: [],
  declicIds: [],
};

const declic = (objectifs: string[], couvre: string[]): DeclicDef =>
  ({
    id: "T9-ESS-D01",
    chapterId: "T9-ESS",
    order: 1,
    objective: objectifs[0],
    detailedObjectives: objectifs,
    coverage: couvre.map((mappingId) => ({ mappingId, coverage: "full" as const })),
    cards: [],
  }) as unknown as DeclicDef;

const mots = (d: DeclicDef) => horsExtrait(d, chapitre).map((h) => `${h.mot}:${h.vientDe}`);

describe("les notions hors de l'extrait couvert", () => {
  it("signale une notion que le programme rattache à une exigence non couverte", () => {
    expect(mots(declic(["Savoir ranger des nombres décimaux."], ["A"]))).toEqual(["décimaux:T-C5"]);
  });

  it("ne dit rien quand l'exigence d'où vient la notion est couverte", () => {
    expect(mots(declic(["Savoir ranger des nombres décimaux."], ["A", "B"]))).toEqual([]);
  });

  it("ne dit rien du vocabulaire de sa propre exigence", () => {
    expect(mots(declic(["Lire un réel sur la droite numérique."], ["A"]))).toEqual([]);
  });

  // L'angle mort, écrit noir sur blanc : ce que le programme ne nomme nulle part est invisible.
  it("ne voit pas une notion absente de tout le programme", () => {
    expect(mots(declic(["Savoir ce qu'est une asymptote."], ["A"]))).toEqual([]);
  });

  it("accepte le vocabulaire du cadre de la section", () => {
    expect(mots(declic(["Connaître les utilisations hors programme."], ["A"]))).toEqual([]);
  });

  it("ne dit rien quand le Déclic ne couvre rien", () => {
    expect(mots(declic(["Savoir ranger des décimaux."], []))).toEqual([]);
  });
});
