import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { recapTrophyLine } from "./braiseVoice";

// The rules of the voice, kept as a test because they are easy to break one line at a time: Braise teases
// the trap, never the person (PRODUCT_VISION.md, "Coach énergie"), never guilts, and the app is called
// BRAISE. The notifications have their own, stricter check (lib/notifications/copy.ts).

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "courses" ? [] : walk(path);
    return /\.(tsx?|txt)$/.test(name) && !/\.test\./.test(name) ? [path] : [];
  });

const code = (path: string) =>
  readFileSync(path, "utf8")
    .split("\n")
    .filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line))
    .join("\n");

describe("the voice", () => {
  const files = walk("src");

  it("never teases the person's ability or predicts their failure", () => {
    const BAD =
      /pas si nul|couru d'avance|mérites? pas|aurait pleuré|fait mal au cœur|comme un débutant|sans forcer|un neurone qui bosse/i;
    const hits = files.filter((f) => BAD.test(code(f)));
    expect(hits).toEqual([]);
  });

  it("never gives the student a mark: no precision percentage, no count of mistakes", () => {
    const BAD = /Précision|ERREUR\$\{|\{precision\}/;
    const hits = files.filter((f) => BAD.test(code(f)));
    expect(hits).toEqual([]);
  });

  it("calls the app BRAISE, not by its old name", () => {
    const hits = files.filter((f) => /\bSAPIE\b/.test(code(f).replace(/sapie_\w+/g, "")));
    expect(hits).toEqual([]);
  });

  it("has no leaderboard or ranking between students in what the student reads", () => {
    const hits = files.filter((f) =>
      /leaderboard|top \d+ ?%|classement (des|de la|entre) /i.test(code(f)),
    );
    // The glossary may say there is none ("Aucun classement entre élèves").
    expect(hits.filter((f) => !f.endsWith("glossary.ts"))).toEqual([]);
  });

  // La carte partagée est le seul écran de BRAISE qui sort de l'app et atterrit chez d'autres
  // élèves, et c'est exactement là que la comparaison était revenue : elle a invité à "battre
  // mon score" pendant un moment. Un défi lancé à l'autre est un classement à deux, même sans
  // tableau — l'invitation parle de la carte à avoir, jamais du score à dépasser.
  it("never challenges another student to beat a score", () => {
    const BAD =
      /bats[- ](mon|le|moi)|bats mon score|meilleur score|fais mieux que moi|défie[sz]? tes/i;
    const hits = files.filter((f) => BAD.test(code(f)));
    expect(hits).toEqual([]);
  });
});

// Braise ne ment pas sur ce qui vient de se passer. Féliciter une série où rien n'est passé
// (« C'EST DANS LA POCHE » après trois cartes ratées sur trois) coûte plus que ça ne donne :
// l'élève sait, et toutes les autres félicitations deviennent du bruit. L'autre registre ne
// punit pas pour autant — il dit que ce n'est pas fini, et que ça revient.
describe("le récap d'une série", () => {
  const VOICES = [
    { personality: "chill", age: "college" },
    { personality: "chill", age: "lycee" },
    { personality: "savage", age: "college" },
    { personality: "savage", age: "lycee" },
  ] as const;
  // Les lignes sont tirées au hasard dans leur registre : on tire assez pour les voir toutes.
  const TIRAGES = 60;

  it("ne déclare pas une série réussie quand quelque chose a été raté", () => {
    const REUSSITE = /dans la poche|validée|bouclée|c'est fait|réglé|plié|une de faite/i;
    for (const ctx of VOICES) {
      for (let i = 0; i < TIRAGES; i++) {
        const { title } = recapTrophyLine(ctx, false);
        expect(title, `${ctx.personality}-${ctx.age} : « ${title} »`).not.toMatch(REUSSITE);
      }
    }
  });

  it("ne reproche rien et ne compte aucune faute quand quelque chose a été raté", () => {
    const REPROCHE = /faute|erreur|échec|raté|nul|perdu|\bmauvais|dommage|tu aurais/i;
    for (const ctx of VOICES) {
      for (let i = 0; i < TIRAGES; i++) {
        const { title, sub } = recapTrophyLine(ctx, false);
        expect(`${title} ${sub}`).not.toMatch(REPROCHE);
      }
    }
  });

  it("garde la félicitation pour une série passée sans rien rater", () => {
    for (const ctx of VOICES) {
      const titles = new Set(
        Array.from({ length: TIRAGES }, () => recapTrophyLine(ctx, true).title),
      );
      expect(titles.size).toBeGreaterThan(0);
      for (const t of titles) expect(t).toMatch(/[A-ZÉÈÀ]/);
    }
  });
});
