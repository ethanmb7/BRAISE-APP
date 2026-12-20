import { VisualView } from "@/components/course/VisualView";
import { visualProblems } from "@/lib/course/validate";
import type { Visual } from "@/lib/course/types";

// La planche des figures : une de chaque sorte, à la taille où un élève les verra. Elle n'existe
// qu'en développement (elle n'est montée que par DraftSettings, lui-même absent du bundle des
// testeurs) et sert à deux choses : voir ce qu'on peut demander au moteur avant d'écrire une
// carte, et voir tout de suite ce qu'une retouche de dessin casse ailleurs.
//
// Chaque figure passe par le validateur avant d'être montrée. Une planche qui afficherait une
// figure que le validateur refuse mentirait sur ce qu'on a le droit d'écrire.

const FIGURES: { titre: string; pour: string; visual: Visual }[] = [
  {
    titre: "Lire une image sur la courbe",
    pour: "Lire une fonction",
    visual: {
      kind: "plane",
      ariaLabel:
        "Un repère avec une courbe qui descend puis remonte. Le point d'abscisse 2 est à l'ordonnée 1, marqué par des pointillés vers les deux axes.",
      caption: "f(2) = 1",
      xMin: -3,
      xMax: 4,
      yMin: -2,
      yMax: 4,
      scales: "fit",
      curves: [
        {
          points: [
            { x: -3, y: 3 },
            { x: -1, y: -1 },
            { x: 1, y: -2 },
            { x: 2, y: 1 },
            { x: 3.5, y: 4 },
          ],
          label: "(C)",
        },
      ],
      points: [{ x: 2, y: 1, label: "A", read: "both" }],
    },
  },
  {
    titre: "L'intervalle où ça monte",
    pour: "Variations et extremums",
    visual: {
      kind: "plane",
      ariaLabel:
        "Un repère avec une courbe en creux. La portion d'axe de 1 à 4 est soulignée : c'est là que la courbe monte.",
      xMin: -2,
      xMax: 5,
      yMin: -3,
      yMax: 3,
      scales: "fit",
      curves: [
        {
          points: [
            { x: -2, y: 2 },
            { x: 0, y: -1 },
            { x: 1, y: -2 },
            { x: 3, y: 0 },
            { x: 5, y: 3 },
          ],
        },
      ],
      points: [{ x: 1, y: -2, label: "minimum" }],
      xBand: { from: 1, to: 4, label: "croissante" },
    },
  },
  {
    titre: "Un vecteur et son translaté",
    pour: "Vecteurs",
    visual: {
      kind: "plane",
      ariaLabel:
        "Un repère avec deux flèches identiques : l'une va de A(−2, −1) à B(1, 1), l'autre de C(0, −2) à D(3, 0).",
      caption: "AB = CD",
      xMin: -3,
      xMax: 4,
      yMin: -3,
      yMax: 3,
      points: [
        { x: -2, y: -1, label: "A" },
        { x: 1, y: 1, label: "B" },
        { x: 0, y: -2, label: "C" },
        { x: 3, y: 0, label: "D" },
      ],
      segments: [
        { from: { x: -2, y: -1 }, to: { x: 1, y: 1 }, kind: "vector" },
        { from: { x: 0, y: -2 }, to: { x: 3, y: 0 }, kind: "vector" },
      ],
    },
  },
  {
    titre: "La droite qui passe par deux points",
    pour: "Droites du plan",
    visual: {
      kind: "plane",
      ariaLabel:
        "Un repère avec une droite passant par les points (−1, 0) et (1, 1), prolongée jusqu'aux bords.",
      caption: "y = 0,5x + 0,5",
      xMin: -4,
      xMax: 4,
      yMin: -3,
      yMax: 3,
      points: [
        { x: -1, y: 0, label: "P" },
        { x: 1, y: 1, label: "Q" },
      ],
      segments: [{ from: { x: -1, y: 0 }, to: { x: 1, y: 1 }, kind: "line", label: "(d)" }],
    },
  },
  {
    titre: "Un intervalle sur la droite graduée",
    pour: "Nombres réels",
    visual: {
      kind: "number-line",
      ariaLabel: "Une droite graduée de −2 à 6, avec la bande de −1 inclus à 4 exclu.",
      caption: "[−1, 4[",
      min: -2,
      max: 6,
      interval: { from: -1, to: 4, fromClosed: true, toClosed: false },
    },
  },
  {
    titre: "Des boîtes emboîtées",
    pour: "Nombres réels",
    visual: {
      kind: "nested-boxes",
      ariaLabel: "La boîte ℝ contient ℚ, qui contient ℤ, qui contient ℕ.",
      caption: "ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ",
      boxes: [
        {
          label: "ℝ",
          children: [{ label: "ℚ", children: [{ label: "ℤ", children: [{ label: "ℕ" }] }] }],
        },
      ],
    },
  },
  {
    titre: "Un partage et son reste",
    pour: "Arithmétique",
    visual: {
      kind: "groups",
      ariaLabel: "Vingt-trois points partagés entre quatre : cinq chacun, et il en reste trois.",
      caption: "23 = 4 × 5 + 3",
      total: 23,
      shareAmong: 4,
    },
  },
];

export function FigureGallery() {
  return (
    <div className="figure-gallery">
      {FIGURES.map((f) => {
        const problemes = visualProblems(f.visual);
        return (
          <section key={f.titre} className="figure-gallery-item">
            <header className="figure-gallery-head">
              <b>{f.titre}</b>
              <span>{f.pour}</span>
            </header>
            {problemes.length > 0 ? (
              <ul className="figure-gallery-errors">
                {problemes.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            ) : (
              <VisualView visual={f.visual} />
            )}
          </section>
        );
      })}
    </div>
  );
}
