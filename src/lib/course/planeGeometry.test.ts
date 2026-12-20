import { describe, expect, it } from "vitest";
import { smoothPath, toFrame, type Pt } from "./planeGeometry";

const BOX = { x0: 0, y0: 0, x1: 100, y1: 100 };
/** Les deux bouts rendus, arrondis, pour comparer sans se battre avec les flottants. */
const ends = (a: Pt, b: Pt) => {
  const cut = toFrame(a, b, BOX);
  return cut?.map((p) => [Math.round(p.x), Math.round(p.y)]);
};

describe("toFrame — prolonger une droite jusqu'aux bords", () => {
  it("prolonge une horizontale d'un bord à l'autre", () => {
    expect(ends({ x: 40, y: 50 }, { x: 60, y: 50 })).toEqual([
      [0, 50],
      [100, 50],
    ]);
  });

  it("prolonge une verticale, que les deux points soient donnés dans un sens ou dans l'autre", () => {
    expect(ends({ x: 30, y: 20 }, { x: 30, y: 80 })).toEqual([
      [30, 0],
      [30, 100],
    ]);
    expect(ends({ x: 30, y: 80 }, { x: 30, y: 20 })).toEqual([
      [30, 100],
      [30, 0],
    ]);
  });

  it("coupe une oblique sur les deux coins qu'elle traverse", () => {
    expect(ends({ x: 20, y: 20 }, { x: 40, y: 40 })).toEqual([
      [0, 0],
      [100, 100],
    ]);
  });

  it("prolonge une droite dont les deux points donnés sont hors du cadre", () => {
    // Une droite est définie par deux points, qui n'ont aucune raison d'être dans le cadre.
    expect(ends({ x: -50, y: 50 }, { x: 150, y: 50 })).toEqual([
      [0, 50],
      [100, 50],
    ]);
  });

  it("ne rend rien quand la droite ne touche pas le cadre", () => {
    expect(toFrame({ x: 0, y: 200 }, { x: 100, y: 200 }, BOX)).toBeNull();
  });

  it("ne rend rien quand les deux points sont confondus", () => {
    // Un seul point ne définit aucune droite : mieux vaut ne rien tracer qu'en inventer une.
    expect(toFrame({ x: 10, y: 10 }, { x: 10, y: 10 }, BOX)).toBeNull();
  });

  it("garde le sens donné : le premier bout est du côté du premier point", () => {
    const cut = toFrame({ x: 60, y: 50 }, { x: 40, y: 50 }, BOX);
    expect(Math.round(cut![0].x)).toBe(100);
  });
});

describe("smoothPath — la courbe qui passe par ses points", () => {
  it("ne trace rien avec moins de deux points", () => {
    expect(smoothPath([])).toBe("");
    expect(smoothPath([{ x: 1, y: 2 }])).toBe("");
  });

  it("trace un segment droit avec deux points, sans courbure inventée", () => {
    expect(
      smoothPath([
        { x: 0, y: 0 },
        { x: 10, y: 20 },
      ]),
    ).toBe("M 0 0 L 10 20");
  });

  it("part du premier point et arrive au dernier", () => {
    const d = smoothPath([
      { x: 0, y: 0 },
      { x: 10, y: 5 },
      { x: 20, y: 0 },
    ]);
    expect(d.startsWith("M 0 0")).toBe(true);
    expect(d.trim().endsWith("20 0")).toBe(true);
  });

  it("passe par chacun des points donnés, pas seulement par les bouts", () => {
    // La propriété qui compte : une courbe de cours qui « rate » un point affiché ment sur la
    // lecture qu'on demande à l'élève d'en faire.
    const pts = [
      { x: 0, y: 0 },
      { x: 10, y: 30 },
      { x: 20, y: 10 },
      { x: 30, y: 40 },
    ];
    const d = smoothPath(pts);
    for (const p of pts.slice(1)) expect(d).toContain(`${p.x} ${p.y}`);
  });

  it("donne une cubique par intervalle", () => {
    const d = smoothPath([
      { x: 0, y: 0 },
      { x: 1, y: 1 },
      { x: 2, y: 0 },
      { x: 3, y: 1 },
    ]);
    expect(d.match(/C /g)?.length).toBe(3);
  });

  it("reste droite sur des points alignés, au lieu d'onduler", () => {
    const d = smoothPath([
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 20, y: 20 },
      { x: 30, y: 30 },
    ]);
    // Chaque point de contrôle d'une courbe entre points alignés est lui-même sur la droite y = x.
    for (const [, a, b] of d.matchAll(/(-?[\d.]+) (-?[\d.]+),/g)) {
      expect(Number(a)).toBeCloseTo(Number(b), 6);
    }
  });
});
