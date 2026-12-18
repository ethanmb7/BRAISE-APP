import { describe, expect, it } from "vitest";

import { calculsFaux, calculsFauxDeck } from "./calcul";
import type { DeclicDef, ReviewDeckDef } from "./types";

const declic = (cards: unknown[]) => ({ cards }) as unknown as DeclicDef;
const reveal = (text: string) => ({ id: "C1", order: 1, type: "reveal", text });
const choix = (
  text: string,
  bonne: string,
  mauvaise: string,
  fbBonne: string,
  fbMauvaise: string,
) => ({
  id: "C2",
  order: 2,
  type: "choice",
  text,
  choices: [
    { id: "A", label: bonne, correct: true, feedback: fbBonne },
    { id: "B", label: mauvaise, feedback: fbMauvaise },
  ],
});
const fautes = (d: DeclicDef) => calculsFaux(d).filter((f) => f.severite === "faute");

describe("les calculs écrits dans un Déclic", () => {
  it("attrape une multiplication fausse dans une explication", () => {
    const f = fautes(declic([reveal("On a 12 × 8 = 94, donc ça passe.")]));
    expect(f).toHaveLength(1);
    expect(f[0].vraie).toBe("96");
  });

  it("laisse passer un calcul juste, décimales françaises comprises", () => {
    expect(fautes(declic([reveal("Le pas vaut 1 ÷ 5 = 0,2, et 3 × 0,2 = 0,6.")]))).toEqual([]);
  });

  it("vérifie aussi une division euclidienne écrite en entier", () => {
    expect(fautes(declic([reveal("100 = 12 × 8 + 4.")]))).toEqual([]);
    expect(fautes(declic([reveal("100 = 12 × 8 + 5.")]))).toHaveLength(1);
  });

  it("vérifie les inégalités", () => {
    expect(fautes(declic([reveal("Ici 12 × 8 > 90, donc ça dépasse.")]))).toEqual([]);
    expect(fautes(declic([reveal("Ici 12 × 8 < 90, donc ça passe.")]))).toHaveLength(1);
  });

  it("juge un ≈ au rang où il est écrit", () => {
    expect(fautes(declic([reveal("55 ÷ 7 ≈ 7,857")]))).toEqual([]);
    // 7,9 est l'arrondi correct au dixième : c'est 7,8 qui ne l'est pas.
    expect(fautes(declic([reveal("55 ÷ 7 ≈ 7,9")]))).toEqual([]);
    expect(fautes(declic([reveal("55 ÷ 7 ≈ 7,8")]))).toHaveLength(1);
  });

  // Une égalité littérale énonce une règle, pas un résultat : la vérifier demanderait de savoir
  // ce que valent les lettres.
  it("ne touche pas à un calcul qui contient une lettre", () => {
    expect(fautes(declic([reveal("a = k × b, et le résultat est a × q.")]))).toEqual([]);
  });

  // Un Déclic montre des choses fausses : c'est son métier.
  it("ne traite pas en faute l'erreur qu'une question met en scène", () => {
    const d = declic([
      choix(
        "Quelqu'un écrit 12/18 = 6/18. C'est juste ?",
        "Non.",
        "Oui.",
        "En divisant les deux : 12/18 = 6/9.",
        "6/18 = 1/3, pas 2/3.",
      ),
    ]);
    expect(fautes(d)).toEqual([]);
    expect(calculsFaux(d).map((f) => f.severite)).toContain("a-regarder");
  });

  it("traite en faute une erreur dans le retour de la bonne réponse", () => {
    const d = declic([
      choix("Combien ?", "7 packs.", "8 packs.", "7 × 7 = 48, ça passe.", "56 > 50."),
    ]);
    expect(fautes(d)).toHaveLength(1);
    expect(fautes(d)[0].vraie).toBe("49");
  });

  it("ne lit pas « √9 = 3 » comme « 9 = 3 »", () => {
    // Le radical n'est ni une lettre ni un opérateur : sans garde, la chaîne commence au 9 et le
    // contrôle accuse un Déclic qui a raison. Tout le chapitre des nombres réels écrit des racines.
    const d = declic([
      { id: "C1", order: 1, type: "reveal", text: "9 est un carré parfait : √9 = 3 = 3/1." },
    ]);
    expect(fautes(d)).toEqual([]);
  });

  it("attrape encore un calcul faux écrit à côté d'une racine", () => {
    const d = declic([
      { id: "C2", order: 2, type: "reveal", text: "√2 est irrationnel, et 3 × 4 = 11." },
    ]);
    expect(fautes(d)).toHaveLength(1);
  });

  it("vérifie la légende d'une image, qui affirme", () => {
    const d = declic([
      {
        id: "C3",
        order: 3,
        type: "reveal",
        text: "voir",
        visual: { kind: "number-line", min: 0, max: 10, ariaLabel: "a", caption: "3 × 4 = 11" },
      },
    ]);
    expect(fautes(d)).toHaveLength(1);
  });
});

describe("les calculs d'un deck de révision", () => {
  const deck = (card: unknown) => ({ cards: [card] }) as unknown as ReviewDeckDef;

  it("laisse l'affirmation d'une carte Intox, fausse par construction", () => {
    const d = deck({
      id: "R1",
      order: 1,
      statement: "12 × 8 = 94.",
      answer: "intox",
      concept: "c",
      difficulty: 1,
      tags: [],
      feedback: { correct: "12 × 8 = 96.", incorrect: "Non : 12 × 8 = 96." },
      correction: "12 × 8 = 96.",
    });
    expect(calculsFauxDeck(d).filter((f) => f.severite === "faute")).toEqual([]);
  });

  it("attrape une correction fausse", () => {
    const d = deck({
      id: "R2",
      order: 1,
      statement: "12 × 8 = 94.",
      answer: "intox",
      concept: "c",
      difficulty: 1,
      tags: [],
      feedback: { correct: "ok", incorrect: "ok" },
      correction: "12 × 8 = 95.",
    });
    expect(calculsFauxDeck(d).filter((f) => f.severite === "faute")).toHaveLength(1);
  });
});
