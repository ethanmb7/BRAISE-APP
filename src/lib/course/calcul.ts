// Tout calcul écrit dans un Déclic est refait par la machine et comparé à ce qui est annoncé.
//
// C'est le garde-fou le moins spectaculaire et le plus utile. Un Déclic qui écrit « 12 × 8 = 94 »
// perd plus de crédit en une ligne qu'il n'en gagne en dix cartes réussies, et rien d'autre ne
// l'attrape : ni le validateur de structure, ni la mesure d'écran, ni la relecture de ton. Un œil
// humain relit mal des chiffres justement parce qu'ils ont l'air justes.
//
// Ce qui est vérifié : les suites d'opérations entièrement numériques, reliées par =, ≈, <, >, ⩽,
// ⩾. « 100 = 12 × 8 + 4 », « 3 × 0,2 = 0,6 », « −7,2 < −7 », « 55 ÷ 7 ≈ 7,857 ».
//
// Ce qui est ignoré, volontairement : dès qu'une lettre entre dans le calcul (« a × q », « a = kb »,
// « b // a »), on ne touche à rien. Une égalité littérale dit une règle, pas un résultat, et la
// vérifier demanderait de comprendre ce que valent les lettres. L'arithmétique fausse, elle, est
// toujours écrite en chiffres. Ignoré aussi : un calcul collé à un signe que la machine ne sait
// pas calculer mais qui n'est pas une lettre — une racine, un exposant. « √9 = 3 » se lirait
// « 9 = 3 » et ferait accuser un Déclic juste.
import type { DeclicDef, ReviewDeckDef, Text } from "./types.ts";

/**
 * Où le calcul est écrit décide de ce qu'il vaut.
 *
 * Un Déclic montre des choses fausses, c'est son métier : la carte piège cite l'erreur qu'un élève
 * va faire, et une mauvaise réponse est une mauvaise réponse. Une égalité fausse n'y est pas un
 * bug, c'est le contenu.
 *
 * Partout où Braise affirme en son nom — une révélation, la fiche de fin, la légende d'une image,
 * la bonne réponse et son feedback, la correction d'une carte de révision — une égalité fausse est
 * une faute, et rien d'autre ne l'attrapera.
 */
export type Severite = "faute" | "a-regarder";

export type CalculFaux = {
  where: string;
  severite: Severite;
  /** L'égalité telle qu'elle est écrite. */
  ecrit: string;
  /** Ce que vaut vraiment le membre de gauche. */
  vraie: string;
};

const NOMBRE = String.raw`\d+(?:[.,]\d+)?`;
const OP = String.raw`[+\-−×x*÷/]`;
const COMP = String.raw`[=≈<>]|⩽|⩾|≤|≥`;
// Un morceau de calcul : des nombres, des opérateurs, des parenthèses, et rien d'autre. Le point
// d'ancrage est le comparateur : sans lui il n'y a rien à vérifier.
const TERME = String.raw`\(?\s*${NOMBRE}\s*\)?(?:\s*${OP}\s*\(?\s*${NOMBRE}\s*\)?)*`;
const CHAINE = new RegExp(String.raw`${TERME}(?:\s*(?:${COMP})\s*${TERME})+`, "g");

/** Les nombres s'écrivent à la française : 0,6 et non 0.6. */
function valeur(expr: string): number | null {
  const t = expr
    .replace(/\s+/g, "")
    .replace(/,/g, ".")
    .replace(/[×x]/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-");
  if (!/^[\d.+\-*/()]+$/.test(t)) return null;
  try {
    // Évaluation d'une expression purement numérique, construite ici à partir d'un texte filtré
    // caractère par caractère juste au-dessus : aucune entrée extérieure n'arrive jusqu'ici.
    const n = Function(`"use strict";return (${t})`)() as unknown;
    return typeof n === "number" && Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

const fr = (n: number) =>
  String(Number(n.toFixed(6)))
    .replace(".", ",")
    .replace("-", "−");

/** Combien de décimales porte le membre écrit : sert à juger un ≈ au bon rang. */
function decimales(s: string): number {
  const m = /[.,](\d+)/.exec(s.trim());
  return m ? m[1].length : 0;
}

function compare(g: number, signe: string, d: number, ecritDroite: string): boolean {
  switch (signe) {
    case "=":
      return Math.abs(g - d) < 1e-9;
    case "≈": {
      // Un ≈ est juste quand la valeur annoncée est l'arrondi correct au rang où elle est écrite.
      const rang = 0.5 * 10 ** -decimales(ecritDroite);
      return Math.abs(g - d) <= rang + 1e-12;
    }
    case "<":
      return g < d;
    case ">":
      return g > d;
    case "⩽":
    case "≤":
      return g <= d;
    case "⩾":
    case "≥":
      return g >= d;
    default:
      return true;
  }
}

// Un signe qui change la valeur du nombre qui le suit sans être une lettre ni un opérateur, donc
// que `valeur()` ne saurait pas calculer et que la chaîne ne voit pas. « √9 = 3 » se lit « 9 = 3 »
// si on l'ignore, et le contrôle accuse un Déclic juste. Un tel signe au ras du calcul suffit à
// renoncer : mieux vaut ne rien vérifier que refuser une vérité.
const PREFIXE_OPAQUE = /[√∛^]/;

/** Les calculs faux d'un texte. */
function dansTexte(texte: string, where: string, severite: Severite): CalculFaux[] {
  const out: CalculFaux[] = [];
  for (const m of texte.matchAll(CHAINE)) {
    const brut = m[0];
    const avant = m.index > 0 ? texte[m.index - 1] : "";
    if (PREFIXE_OPAQUE.test(avant)) continue;
    const chaine = brut.trim().replace(/[\s,.]+$/, "");
    const morceaux = chaine.split(new RegExp(String.raw`\s*(${COMP})\s*`));
    if (morceaux.length < 3) continue;
    // Un seul nombre de chaque côté sans opération (« 3 = 3 ») n'apprend rien ; on veut au moins
    // un calcul quelque part dans la chaîne.
    if (!new RegExp(OP).test(chaine.replace(/−(?=\d)/g, ""))) continue;

    for (let i = 0; i + 2 < morceaux.length; i += 2) {
      const gTxt = morceaux[i];
      const signe = morceaux[i + 1];
      const dTxt = morceaux[i + 2];
      const g = valeur(gTxt);
      const d = valeur(dTxt);
      if (g === null || d === null) continue;
      if (compare(g, signe, d, dTxt)) continue;
      out.push({
        where,
        severite,
        ecrit: `${gTxt.trim()} ${signe} ${dTxt.trim()}`,
        vraie: signe === "=" || signe === "≈" ? fr(g) : `${fr(g)} et ${fr(d)}`,
      });
    }
  }
  return out;
}

function voix(t: Text): string[] {
  return typeof t === "string" ? [t] : [t.text, ...Object.values(t.variants ?? {})];
}

function lire(t: Text | undefined, where: string, severite: Severite, out: CalculFaux[]) {
  if (!t) return;
  for (const v of voix(t)) out.push(...dansTexte(v, where, severite));
}

/** Rien à vérifier : le texte EST l'erreur qu'on montre. */
const IGNORE = null;

/** Tous les calculs faux écrits dans un Déclic, cartes, réponses et feedbacks compris. */
export function calculsFaux(d: DeclicDef): CalculFaux[] {
  const out: CalculFaux[] = [];
  const faute = "faute" as const;
  const regarder = "a-regarder" as const;

  for (const c of d.cards) {
    // Une question peut citer l'erreur qu'elle met en scène ; une explication, non.
    lire(c.text, c.id, c.type === "choice" ? regarder : faute, out);
    if (c.visual?.caption) lire(c.visual.caption, `${c.id} (légende)`, faute, out);

    if (c.type === "choice") {
      for (const v of [c, ...(c.variants ?? [])]) {
        if (v.visual?.caption) lire(v.visual.caption, `${c.id} (légende)`, faute, out);
        for (const ch of v.choices) {
          // L'étiquette d'une mauvaise réponse est l'erreur elle-même : on n'y touche pas.
          if (ch.correct) lire(ch.label, `${c.id} › ${ch.id}`, faute, out);
          else void IGNORE;
          lire(ch.feedback, `${c.id} › ${ch.id}`, ch.correct ? faute : regarder, out);
        }
      }
    }

    if (c.type === "multi-step-choice") {
      for (const set of [{ steps: c.steps }, ...(c.variants ?? [])]) {
        for (const st of set.steps) {
          lire(st.question, st.id, regarder, out);
          lire(st.subject, st.id, regarder, out);
          if (st.visual?.caption) lire(st.visual.caption, `${st.id} (légende)`, faute, out);
          for (const op of st.options) {
            if (op.correct) lire(op.label, `${st.id} › ${op.id}`, faute, out);
            lire(op.feedback, `${st.id} › ${op.id}`, op.correct ? faute : regarder, out);
          }
        }
      }
    }
  }
  return out;
}

/** Les calculs faux d'un deck de révision. */
export function calculsFauxDeck(deck: ReviewDeckDef): CalculFaux[] {
  const out: CalculFaux[] = [];
  for (const c of deck.cards) {
    // L'affirmation d'une carte Intox est fausse par construction.
    if (c.answer === "carre") lire(c.statement, c.id, "faute", out);
    lire(c.correction, c.id, "faute", out);
    lire(c.feedback.correct, `${c.id} (juste)`, "faute", out);
    lire(c.feedback.incorrect, `${c.id} (raté)`, "a-regarder", out);
  }
  return out;
}
