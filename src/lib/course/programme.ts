// Ce qu'un Déclic enseigne, confronté au texte officiel de ce qu'il dit couvrir.
//
// Ce que ce fichier fait : il prend les objectifs qu'un auteur a écrits pour son Déclic — la liste
// « à la fin, l'élève sait faire ceci » — et cherche chacun de leurs mots dans les extraits
// officiels des exigences que le Déclic déclare couvrir. Les mots qui ne s'y trouvent nulle part
// sont signalés.
//
// Ce qu'il ne fait pas, et qu'il ne faut pas lui demander. **Il compare des mots, il ne comprend
// rien.** Une notion reformulée lui échappe entièrement : si l'extrait dit « droite numérique » et
// que le Déclic dit « axe gradué », il criera au hors-programme alors que c'est la même chose ; et
// si le Déclic enseigne une notion absente du programme avec les mots du programme, il ne verra
// rien. Il oriente une relecture humaine vers les endroits à regarder. Il ne la remplace pas, et
// il ne refuse jamais rien.
//
// Les objectifs, et pas le texte des cartes : une carte contient des décors, des prénoms et des
// pizzas, qui ne sont pas des notions. Les objectifs sont ce que l'auteur revendique enseigner.
import { officialText } from "./validate.ts";
import type { ChapterDef, DeclicDef } from "./types.ts";

export type HorsExtrait = { declicId: string; mot: string; vientDe: string };

/** Mots trop courants pour désigner quoi que ce soit, même quand le programme les emploie. */
const VIDES = new Set([
  "avec",
  "dans",
  "pour",
  "sans",
  "sous",
  "entre",
  "quand",
  "alors",
  "donc",
  "mais",
  "puis",
  "cette",
  "celui",
  "celle",
  "ceux",
  "leur",
  "elle",
  "elles",
  "même",
  "aussi",
  "comme",
  "savoir",
  "sait",
  "être",
  "etre",
  "avoir",
  "faire",
  "fait",
  "faut",
  "peut",
  "doit",
  "dire",
  "quel",
  "quelle",
  "tout",
  "toute",
  "toutes",
  "tous",
  "chaque",
  "autre",
  "autres",
  "plus",
  "moins",
  "très",
  "bien",
  "juste",
  "seul",
  "seule",
  "jamais",
  "toujours",
  "deux",
  "trois",
  "exemple",
  "exemples",
  "type",
  "types",
  "cadre",
  "notions",
  "notion",
  "situation",
  "études",
  "élèves",
  "eleves",
  "nombre",
  "nombres",
  "donné",
  "donnée",
  "données",
  "lorsque",
  "ainsi",
  "leurs",
  "celui-ci",
  "étudiée",
  "etudiee",
  "travail",
  "mené",
  "mene",
  "cycle",
  "présentée",
  // Les verbes de capacité et les mots d'appréciation : le programme les emploie partout, et ils
  // ne désignent aucune notion. Sans eux, le contrôle signalait « lire », « grand » et « donne ».
  "lire",
  "placer",
  "utiliser",
  "utilisation",
  "donner",
  "donne",
  "présenter",
  "presenter",
  "modéliser",
  "modeliser",
  "résoudre",
  "resoudre",
  "grand",
  "grande",
  "petit",
  "petite",
  "valeur",
  "valeurs",
  "problème",
  "problèmes",
  "probleme",
  "problemes",
]);

/** Deux mots se ressemblent assez : minuscules, accents ôtés, pluriel et féminin simples rabotés. */
function racine(mot: string): string {
  const base = mot
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
  return base.replace(/(aux|eaux|ales|els|elle|ues|es|s|x|e)$/, "");
}

function mots(texte: string): string[] {
  return (texte.match(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'-]{3,}/g) ?? [])
    .map((m) => m.replace(/^[ldnjmtsc]'/i, ""))
    .filter((m) => m.length >= 4 && !VIDES.has(m.toLowerCase()));
}

function racinesDe(textes: string[]): Set<string> {
  const out = new Set<string>();
  for (const t of textes) for (const m of mots(t)) out.add(racine(m));
  return out;
}

/**
 * Les notions qu'un Déclic revendique enseigner et qui appartiennent, dans le texte officiel, à
 * une **autre** exigence que celles qu'il déclare couvrir.
 *
 * Le vocabulaire comparé est celui du programme lui-même : les mots des extraits officiels du
 * chapitre, et rien d'autre. Un mot des objectifs n'est signalé que s'il se trouve dans un extrait
 * du chapitre sans se trouver dans ceux que le Déclic couvre. D'où vient la précision — chaque
 * signalement dit de quelle exigence le mot vient — et d'où vient l'angle mort : une notion que
 * le programme ne nomme nulle part passe sans être vue. Celle-là, seul un professeur l'attrape.
 */
export function horsExtrait(d: DeclicDef, chapter: ChapterDef): HorsExtrait[] {
  // Sans couverture déclarée, il n'y a rien à confronter : tout le chapitre serait « ailleurs ».
  if (d.coverage.length === 0) return [];
  const couvert = new Set(d.coverage.map((c) => c.mappingId));
  const sien = racinesDe([
    ...chapter.mappings.filter((m) => couvert.has(m.id)).map((m) => officialText(m, chapter) ?? ""),
    chapter.source.cadre ?? "",
  ]);

  // Le vocabulaire du reste du chapitre, et l'exigence d'où chaque mot vient.
  const ailleurs = new Map<string, string>();
  for (const m of chapter.mappings) {
    if (couvert.has(m.id)) continue;
    const texte = officialText(m, chapter);
    if (!texte) continue;
    for (const w of mots(texte)) {
      const r = racine(w);
      if (!sien.has(r) && !ailleurs.has(r)) ailleurs.set(r, m.codeOfficiel ?? m.id);
    }
  }

  const vus = new Set<string>();
  const out: HorsExtrait[] = [];
  for (const texte of [d.objective, ...d.detailedObjectives]) {
    for (const w of mots(texte)) {
      const r = racine(w);
      const source = ailleurs.get(r);
      if (!source || vus.has(r)) continue;
      vus.add(r);
      out.push({ declicId: d.id, mot: w, vientDe: source });
    }
  }
  return out;
}
