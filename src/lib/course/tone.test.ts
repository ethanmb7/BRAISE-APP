import { describe, expect, it } from "vitest";

import { toneWarnings } from "./tone";
import type { DeclicDef } from "./types";

const base = (cards: DeclicDef["cards"]): DeclicDef => ({
  id: "T-TEST-D01",
  chapterId: "T-TEST",
  order: 1,
  title: "t",
  version: "1.0",
  targetDurationSec: [60, 120],
  difficulty: { level: 1, label: "l" },
  objective: "o",
  prerequisites: [],
  detailedObjectives: [],
  coverage: [],
  misconceptionIds: [],
  cards,
  assessment: {
    cardId: "x",
    understoodMinScore: 1,
    requireDiscriminatingStep: false,
    understoodMessage: "m",
    needsReinforcementMessage: "m",
    followUpCount: 1,
  },
  mastery: { requiredDeferredSuccesses: 1, requiredCardRatio: 1 },
  deckId: "T-TEST-D01-REV",
  statut: { etat: "non_relu", valide_par: null, date_validation: null },
});

const reveal = (id: string, text: string) =>
  ({ id, order: 1, type: "reveal", text }) as DeclicDef["cards"][number];

const choice = (id: string, text: string, feedback: string) =>
  ({
    id,
    order: 1,
    type: "choice",
    text,
    choices: [{ id: "A", label: "oui", correct: true, feedback }],
  }) as DeclicDef["cards"][number];

const messages = (d: DeclicDef) => toneWarnings(d).map((w) => w.message);

describe("les contrôles de ton", () => {
  it("attrape le ton du professeur", () => {
    const w = messages(base([reveal("c1", "Vous devez retenir que tu divises par 2.")]));
    expect(w.some((m) => m.includes("ton de prof"))).toBe(true);
  });

  // « Vous êtes 6 potes » est un pluriel, pas un vouvoiement, et c'est exactement le ton visé.
  // Le premier jet du contrôle l'avait signalé sur M2-ARI-D02 : c'était lui qui avait tort.
  it("laisse passer le « vous » qui désigne un groupe dont l'élève fait partie", () => {
    const w = messages(base([reveal("c1", "Vous êtes 6 potes et tu prends 4 parts.")]));
    expect(w.filter((m) => m.includes("ton de prof"))).toEqual([]);
  });

  it("signale un retour qui s'ouvre sur la sanction", () => {
    const w = messages(base([choice("c1", "Tu en prends combien ?", "Faux, c'est 4 parts.")]));
    expect(w.some((m) => m.includes("sanction"))).toBe(true);
  });

  it("signale un Déclic qui ne s'adresse presque jamais à l'élève", () => {
    const cards = Array.from({ length: 8 }, (_, i) =>
      reveal(`c${i}`, "Le quotient vaut 4 et le reste vaut 0."),
    );
    expect(messages(base(cards)).some((m) => m.includes("pas une conversation"))).toBe(true);
  });

  it("ne dit rien d'un Déclic qui parle à l'élève", () => {
    const cards = Array.from({ length: 8 }, (_, i) => reveal(`c${i}`, "Tu divises, tu gardes 4."));
    expect(messages(base(cards))).toEqual([]);
  });
});
