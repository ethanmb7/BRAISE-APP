import { describe, expect, it } from "vitest";
import { visualProblems } from "./validate";
import type { PlaneVisual } from "./types";

/** Un repère minimal et valide, que chaque cas abîme d'une seule façon. */
const repere = (over: Partial<PlaneVisual> = {}): PlaneVisual => ({
  kind: "plane",
  ariaLabel: "un repère",
  xMin: -4,
  xMax: 4,
  yMin: -3,
  yMax: 3,
  ...over,
});
const souci = (over: Partial<PlaneVisual> = {}) => visualProblems(repere(over));

describe("le repère du plan, relu avant d'être affiché", () => {
  it("laisse passer un repère nu", () => {
    expect(souci()).toEqual([]);
  });

  it("laisse passer une lecture de courbe complète", () => {
    expect(
      souci({
        curves: [
          {
            points: [
              { x: -3, y: 2 },
              { x: 0, y: -1 },
              { x: 3, y: 2 },
            ],
            label: "𝒞",
          },
        ],
        points: [{ x: 2, y: 1, label: "A", read: "both" }],
        xBand: { from: 0, to: 3, label: "croissante" },
      }),
    ).toEqual([]);
  });

  it("refuse un cadre à l'envers", () => {
    expect(souci({ xMax: -5 })).toContain("repère : xMin < xMax et yMin < yMax");
    expect(souci({ yMax: -5 })).toContain("repère : xMin < xMax et yMin < yMax");
  });

  it("refuse un pas nul ou négatif", () => {
    expect(souci({ xStep: 0 })).toContain("repère : les pas doivent être positifs");
    expect(souci({ yStep: -1 })).toContain("repère : les pas doivent être positifs");
  });

  it("refuse un quadrillage plus fin que le trait qui le dessine", () => {
    expect(souci({ xMin: 0, xMax: 100 }).join()).toMatch(/carreaux sur un axe/);
  });

  it("refuse un point hors du cadre, qu'on ne verrait pas", () => {
    expect(souci({ points: [{ x: 9, y: 0 }] })).toContain("repère : un point est hors du cadre");
  });

  it("refuse un segment ou un vecteur qui sort du cadre", () => {
    const sortie = { from: { x: 0, y: 0 }, to: { x: 9, y: 0 } };
    expect(souci({ segments: [{ ...sortie, kind: "segment" }] })).toContain(
      "repère : un segment ou un vecteur sort du cadre",
    );
    expect(souci({ segments: [{ ...sortie, kind: "vector" }] })).toContain(
      "repère : un segment ou un vecteur sort du cadre",
    );
  });

  it("accepte une droite définie par deux points hors du cadre", () => {
    // Une droite n'est pas bornée par ses deux points : on ne trace que ce qui traverse le cadre.
    expect(
      souci({
        segments: [{ from: { x: -40, y: -40 }, to: { x: 40, y: 40 }, kind: "line" }],
      }),
    ).toEqual([]);
  });

  it("refuse un trait dont les deux bouts sont au même endroit", () => {
    expect(souci({ segments: [{ from: { x: 1, y: 1 }, to: { x: 1, y: 1 } }] })).toContain(
      "repère : un trait a ses deux bouts au même endroit",
    );
  });

  it("refuse une courbe d'un seul point, ou qui sort du cadre", () => {
    expect(souci({ curves: [{ points: [{ x: 0, y: 0 }] }] })).toContain(
      "repère : une courbe demande au moins deux points",
    );
    expect(
      souci({
        curves: [
          {
            points: [
              { x: 0, y: 0 },
              { x: 9, y: 0 },
            ],
          },
        ],
      }),
    ).toContain("repère : une courbe sort du cadre");
  });

  it("refuse une courbe qui repasse par la même abscisse", () => {
    expect(
      souci({
        curves: [
          {
            points: [
              { x: 0, y: 0 },
              { x: 1, y: 1 },
              { x: 0, y: 2 },
            ],
          },
        ],
      }),
    ).toContain("repère : une courbe repasse par la même abscisse");
  });

  it("refuse une bande à l'envers, qui déborde, ou posée sur un axe invisible", () => {
    expect(souci({ xBand: { from: 2, to: 1 } })).toContain(
      "repère : la bande doit aller de gauche à droite",
    );
    expect(souci({ xBand: { from: 0, to: 9 } })).toContain("repère : la bande sort du cadre");
    expect(souci({ yMin: 1, yMax: 5, xBand: { from: 0, to: 2 } })).toContain(
      "repère : une bande se pose sur l'axe des abscisses, qui doit être visible",
    );
  });

  it("demande toujours ce qu'un lecteur d'écran doit dire à la place de la figure", () => {
    expect(visualProblems({ ...repere(), ariaLabel: "  " })).toContain(
      "un visuel doit avoir un libellé pour les lecteurs d'écran",
    );
  });
});
