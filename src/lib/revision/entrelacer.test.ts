import { describe, expect, it } from "vitest";
import { entrelacer, repetitions } from "./entrelacer";

type C = { n: string; p?: number; id?: string };
const n = (c: C) => c.n;
const p = (c: C) => c.p ?? 0;
const faire = (spec: string): C[] => [...spec].map((ch, i) => ({ n: ch, id: `${ch}${i}` }));

describe("entrelacer une série", () => {
  it("laisse tranquille une série trop courte pour qu'un ordre veuille dire quelque chose", () => {
    expect(entrelacer([{ n: "a" }, { n: "a" }], n)).toEqual([{ n: "a" }, { n: "a" }]);
  });

  it("sépare deux notions parfaitement alternables", () => {
    const out = entrelacer(faire("aaabbb"), n);
    expect(repetitions(out, n)).toBe(0);
  });

  it("ne perd ni ne duplique une carte", () => {
    const cartes = faire("aaabbccccd");
    const out = entrelacer(cartes, n);
    expect(out).toHaveLength(cartes.length);
    expect(new Set(out.map((c) => c.id)).size).toBe(cartes.length);
    expect([...out].sort().length).toBe(cartes.length);
  });

  it("ne colle jamais deux cartes de la même notion quand un ordre le permet", () => {
    for (const spec of ["aabbcc", "aaabbbccc", "aaaabbbbcc", "aabbbcccc", "abcabcabc"]) {
      expect(repetitions(entrelacer(faire(spec), n), n), spec).toBe(0);
    }
  });

  it("réduit au minimum les répétitions quand une notion est majoritaire", () => {
    // Sept « a » sur dix : aucun ordre ne peut les séparer toutes. Le minimum atteignable est
    // 7 − (10 − 7) − 1 = 3 collages.
    const out = entrelacer(faire("aaaaaaabbc"), n);
    expect(repetitions(out, n)).toBe(3);
  });

  it("supporte une série d'une seule notion sans boucler", () => {
    const out = entrelacer(faire("aaaaa"), n);
    expect(out).toHaveLength(5);
    expect(repetitions(out, n)).toBe(4);
  });

  it("n'ouvre pas sur la carte la plus lourde", () => {
    // Le poids sert à ne pas commencer par le mur : à notion égale, le plus léger passe devant.
    const cartes: C[] = [
      { n: "a", p: 2, id: "a-dur" },
      { n: "a", p: 0, id: "a-facile" },
      { n: "b", p: 2, id: "b-dur" },
      { n: "b", p: 0, id: "b-facile" },
    ];
    const out = entrelacer(cartes, n, p);
    expect(out[0].p).toBe(0);
    expect(out[1].p).toBe(0);
    expect(repetitions(out, n)).toBe(0);
  });

  it("rend toujours le même ordre pour la même entrée", () => {
    const cartes = faire("aabbbccd");
    const a = entrelacer(cartes, n).map((c) => c.id);
    const b = entrelacer(cartes, n).map((c) => c.id);
    expect(a).toEqual(b);
  });

  it("ne consomme pas la liste qu'on lui donne", () => {
    const cartes = faire("aabb");
    entrelacer(cartes, n);
    expect(cartes).toHaveLength(4);
  });
});
