// Les contrôles de ton. Ils ne refusent rien : ils signalent, et c'est un humain qui tranche.
//
// La règle de fond ne se vérifie pas par machine — « une discussion entre potes, sans pression,
// jamais de ton de prof » n'est pas une expression régulière. Ce fichier n'attrape que les traces
// les plus franches du registre scolaire : celles qu'on laisse passer en écrivant vite, parce
// qu'on a lu des manuels toute sa vie.
//
// Ce qu'il ne sait pas faire, et qu'il ne faut pas lui demander : juger si une accroche parle
// vraiment de la vie d'un lycéen, ni si une notion sort de l'extrait officiel du programme (ce
// second contrôle attend que les extraits soient collés, voir scripts/extraits.mjs).
import type { CardDef, DeclicDef, Text } from "./types";

export type ToneWarning = { where: string; message: string; extrait: string };

/** Le ton du professeur qui récite, pas du pote qui explique. */
const PROF = [
  [/\bvous devez\b/i, "« vous devez »"],
  [/\bil faut retenir\b/i, "« il faut retenir »"],
  [/\brappelons\b/i, "« rappelons »"],
  [/\bnous allons\b/i, "« nous allons »"],
  [/\bon retiendra\b/i, "« on retiendra »"],
  [/\bil convient de\b/i, "« il convient de »"],
  [/\bn'oubliez pas\b/i, "« n'oubliez pas »"],
  [/\bretenez bien\b/i, "« retenez bien »"],
  [/\bvoyons maintenant\b/i, "« voyons maintenant »"],
  [/\bvous pouvez\b/i, "« vous pouvez »"],
  [/\bvous avez vu\b/i, "« vous avez vu »"],
  [/\bvotre réponse\b/i, "« votre réponse »"],
  [/\bremarquez\b/i, "« remarquez »"],
  [/\bobservez\b/i, "« observez »"],
  [/\bnotez (?:bien|que)\b/i, "« notez que »"],
  [/\bconsidérons\b/i, "« considérons »"],
  [/\bon se souvient que\b/i, "« on se souvient que »"],
  [/\bcomme vu précédemment\b/i, "« comme vu précédemment »"],
] as const;

// Pas de contrôle sur le pronom « vous » tout seul : en français il est aussi le pluriel d'un
// groupe dont l'élève fait partie, et « vous êtes 6 potes » est exactement le ton visé, pas son
// contraire. Le premier jet du contrôle l'a signalé sur un Déclic de maths : c'était le contrôle
// qui avait tort. Ce qui trahit le
// registre scolaire, ce sont les tournures ci-dessus, pas le pronom.

/** Un retour qui s'ouvre sur la sanction au lieu de l'explication. */
const SEC = /^\s*(faux|erreur|incorrect|non\b[.!]|raté|perdu)\b/i;

/** On parle à quelqu'un. */
const TUTOIE = /\btu\b|\bt'\w|\bton\b|\bta\b|\btes\b|\btoi\b|\bte\b/i;

function voices(t: Text): string[] {
  return typeof t === "string" ? [t] : [t.text, ...Object.values(t.variants ?? {})];
}

type Piece = { where: string; text: Text; kind: "carte" | "feedback" | "reponse" };

/** Tout ce qu'un élève peut lire dans un Déclic, avec l'endroit d'où ça vient. */
function pieces(d: DeclicDef): Piece[] {
  const out: Piece[] = [];
  const card = (c: CardDef) => {
    out.push({ where: c.id, text: c.text, kind: "carte" });
    if (c.type === "choice") {
      for (const v of [{ choices: c.choices }, ...(c.variants ?? [])]) {
        for (const ch of v.choices) {
          out.push({ where: `${c.id} › ${ch.id}`, text: ch.feedback, kind: "feedback" });
          out.push({ where: `${c.id} › ${ch.id}`, text: ch.label, kind: "reponse" });
        }
      }
    }
    if (c.type === "multi-step-choice") {
      for (const set of [{ steps: c.steps }, ...(c.variants ?? [])]) {
        for (const st of set.steps) {
          if (st.question) out.push({ where: st.id, text: st.question, kind: "carte" });
          for (const op of st.options) {
            out.push({ where: `${st.id} › ${op.id}`, text: op.feedback, kind: "feedback" });
            out.push({ where: `${st.id} › ${op.id}`, text: op.label, kind: "reponse" });
          }
        }
      }
    }
  };
  for (const c of d.cards) card(c);
  return out;
}

const SNIP = (s: string) => s.trim().replace(/\s+/g, " ").slice(0, 70);

/** Ce qu'une relecture humaine doit regarder en priorité dans ce Déclic. */
export function toneWarnings(d: DeclicDef): ToneWarning[] {
  const out: ToneWarning[] = [];
  const all = pieces(d);

  for (const p of all) {
    for (const voice of voices(p.text)) {
      for (const [re, label] of PROF) {
        if (re.test(voice)) {
          out.push({ where: p.where, message: `ton de prof : ${label}`, extrait: SNIP(voice) });
        }
      }
      if (p.kind === "feedback" && SEC.test(voice)) {
        out.push({
          where: p.where,
          message: "le retour s'ouvre sur la sanction — commencer par ce que l'élève a pensé",
          extrait: SNIP(voice),
        });
      }
    }
  }

  // Pas de seuil par carte : une carte qui pose une règle n'a aucune raison de dire « tu ». C'est
  // le Déclic entier qui doit s'adresser à quelqu'un ; s'il n'y arrive qu'une fois sur quatre,
  // c'est un cours écrit, pas une conversation.
  const spoken = d.cards.filter((c) => voices(c.text).some((v) => TUTOIE.test(v))).length;
  if (spoken * 4 < d.cards.length) {
    out.push({
      where: d.id,
      message: `${spoken} carte(s) sur ${d.cards.length} s'adressent à l'élève — c'est un cours, pas une conversation`,
      extrait: "",
    });
  }
  return out;
}
