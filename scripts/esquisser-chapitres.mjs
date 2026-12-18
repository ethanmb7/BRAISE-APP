// Fabrique le chapter.json d'un chapitre à partir de la carte du programme.
//
//   npm run chapitres:esquisser              tous ceux qui manquent
//   npm run chapitres:esquisser -- M2-ALG    celui-là seulement
//
// Pourquoi un script. Le découpage du programme en chapitres BRAISE vit dans un seul endroit,
// `content-briefs/maths-seconde/00-carte-programme.md`, et recopier ses tableaux à la main dans
// onze chapter.json est exactement le genre de travail où une exigence se perd sans que rien ne
// le dise. Ici, la carte est lue, et l'esquisse en sort.
//
// Ce que le script ne fait pas, et ne fera jamais : remplir un `extrait`. Le texte officiel ne
// vient que du PDF, collé par quelqu'un — voir scripts/extraits.mjs. Une esquisse sort donc avec
// ses exigences nommées et aucune citation, et `course:check` le dira tant que ça dure.
//
// Il n'écrase jamais un chapitre existant : un chapitre déjà écrit lui appartient.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CARTE = join(ROOT, "content-briefs", "maths-seconde", "00-carte-programme.md");
const COURS = join(ROOT, "src", "content", "courses", "maths-seconde");

/** La source, commune à tout le programme 2026 de seconde. La page et le cadre sont propres à
 *  chaque chapitre : ils arrivent avec les extraits, pas ici. */
const SOURCE = {
  authority: "Ministère de l’Éducation nationale",
  programme: "Mathématiques, Seconde générale et technologique",
  applicationYear: "2026-2027",
  bulletin: "BO n°14 du 2 avril 2026",
  nor: "MENE2602914A",
  archive: "content-briefs/_sources/BO26-maths-seconde-annexe-515402.pdf",
};

/**
 * Le découpage. `section` est le code de la section du programme ; `garde`, quand il est là,
 * restreint aux identifiants listés — c'est le cas d'`ICS`, la section la plus chargée du
 * programme, que la carte coupe en deux chapitres parce qu'une proportion et un écart type ne
 * répondent pas à la même question.
 *
 * `hook` est la question qui ouvre le chapitre : elle ne sort pas du programme, c'est une
 * décision d'écriture, et elle se relit comme tout le reste.
 */
const CHAPITRES = [
  {
    id: "M2-ALG",
    dossier: "calcul-et-equations",
    title: "Calcul et équations",
    section: "ALG",
    partie: "Nombres et calculs, algèbre",
    sectionTitre: "Algèbre",
    hook: "Pourquoi « x² = 9 » a deux réponses et « 2x = 9 » une seule ?",
  },
  {
    id: "M2-PRO",
    dossier: "proportions-evolutions",
    title: "Proportions et évolutions",
    section: "ICS",
    sectionTitre: "Information chiffrée et statistique descriptive",
    partie: "Statistiques et probabilités",
    garde: [
      "BO26-M2-ICS-CONT-01",
      "BO26-M2-ICS-CONT-02",
      "BO26-M2-ICS-CONT-03",
      "BO26-M2-ICS-CAP-01",
      "BO26-M2-ICS-CAP-02",
      "BO26-M2-ICS-CAP-03",
      "BO26-M2-ICS-CAP-04",
    ],
    hook: "−50 % puis +50 %, tu reviens au prix de départ ?",
  },
  {
    id: "M2-STA",
    dossier: "statistiques",
    title: "Statistiques",
    section: "ICS",
    sectionTitre: "Information chiffrée et statistique descriptive",
    partie: "Statistiques et probabilités",
    garde: [
      "BO26-M2-ICS-CONT-04",
      "BO26-M2-ICS-CONT-05",
      "BO26-M2-ICS-CONT-06",
      "BO26-M2-ICS-CONT-07",
      "BO26-M2-ICS-CONT-08",
      "BO26-M2-ICS-CONT-09",
      "BO26-M2-ICS-CAP-05",
      "BO26-M2-ICS-CAP-06",
    ],
    hook: "Deux classes ont 12 de moyenne. Laquelle préfères-tu rejoindre ?",
  },
  {
    id: "M2-FON",
    dossier: "lire-une-fonction",
    title: "Lire une fonction",
    section: "FON",
    sectionTitre: "Représentation algébrique et graphique des fonctions",
    partie: "Fonctions",
    hook: "Une courbe, c'est quoi exactement ? Un dessin, ou une liste de points ?",
  },
  {
    id: "M2-VEX",
    dossier: "variations-extremums",
    title: "Variations et extrémums",
    section: "VEX",
    sectionTitre: "Variations et extrémums d’une fonction",
    partie: "Fonctions",
    hook: "Le meilleur prix, le plus court chemin : où une courbe fait-elle demi-tour ?",
  },
  {
    id: "M2-CVQ",
    dossier: "croiser-deux-variables",
    title: "Croiser deux variables",
    section: "CVQ",
    sectionTitre: "Croisement de deux variables qualitatives",
    partie: "Statistiques et probabilités",
    hook: "70 % des fumeurs sont des hommes. 70 % des hommes fument. Même phrase ?",
  },
  {
    id: "M2-PRB",
    dossier: "probabilites",
    title: "Probabilités",
    section: "PRB",
    sectionTitre: "Probabilités",
    partie: "Statistiques et probabilités",
    hook: "Un test fiable à 99 % te dit positif. Tu es malade à 99 % ?",
  },
  {
    id: "M2-VEC",
    dossier: "vecteurs",
    title: "Vecteurs",
    section: "VEC",
    sectionTitre: "Vecteurs et problèmes de géométrie",
    partie: "Géométrie",
    hook: "Deux flèches dessinées à deux endroits différents : quand sont-elles le même vecteur ?",
  },
  {
    id: "M2-DRO",
    dossier: "droites-du-plan",
    title: "Droites du plan",
    section: "DRO",
    sectionTitre: "Droites du plan",
    partie: "Géométrie",
    hook: "Une droite se décrit par une équation. Laquelle, et pourquoi pas une autre ?",
  },
];

/** Les exigences d'une section, relevées dans les tableaux de la carte. */
function exigences(carte, section) {
  const out = [];
  const ligne = new RegExp(
    String.raw`^\|\s*\`(BO26-M2-${section}-[A-Z]+-\d+)\`\s*\|\s*(.+?)\s*\|\s*$`,
  );
  for (const l of carte.split("\n")) {
    const m = ligne.exec(l);
    if (m) out.push({ id: m[1], requirement: nettoyer(m[2]) });
  }
  return out;
}

/** La carte est du markdown : l'emphase et les échappements en sont, le texte officiel non. */
function nettoyer(s) {
  return s
    .replace(/\\([|*_])/g, "$1")
    .replace(/_([^_]+)_\s+—\s+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** `BO26-M2-ALG-CONT-02` → `ALG-C2`, la forme courte du programme, comme dans M2-ARI et M2-REE. */
function codeOfficiel(id, section) {
  const m = /-([A-Z]+)-(\d+)$/.exec(id);
  if (!m) return undefined;
  const lettre = { CONT: "C", CAP: "K", DEM: "D", ALG: "A", APF: "P" }[m[1]];
  return lettre ? `${section}-${lettre}${Number(m[2])}` : undefined;
}

const carte = readFileSync(CARTE, "utf8");
const voulu = process.argv.slice(2).filter((a) => !a.startsWith("--"));
let ecrits = 0;

for (const c of CHAPITRES) {
  if (voulu.length > 0 && !voulu.includes(c.id)) continue;
  const dossier = join(COURS, c.dossier);
  const chemin = join(dossier, "chapter.json");
  if (existsSync(chemin)) {
    console.log(`· ${c.id} — déjà là, laissé tel quel`);
    continue;
  }

  let liste = exigences(carte, c.section);
  if (c.garde) liste = liste.filter((e) => c.garde.includes(e.id));
  if (liste.length === 0) {
    console.error(`✗ ${c.id} — aucune exigence trouvée pour la section ${c.section}`);
    process.exitCode = 1;
    continue;
  }
  if (c.garde && liste.length !== c.garde.length) {
    const manque = c.garde.filter((id) => !liste.some((e) => e.id === id));
    console.error(`✗ ${c.id} — introuvables dans la carte : ${manque.join(", ")}`);
    process.exitCode = 1;
    continue;
  }

  const chapitre = {
    id: c.id,
    subjectId: "maths",
    level: "seconde",
    title: c.title,
    hook: c.hook,
    source: {
      ...SOURCE,
      path: ["Programme de mathématiques", c.partie, c.sectionTitre],
    },
    mappings: liste.map((e) => ({
      id: e.id,
      requirement: e.requirement,
      type: "direct",
      ...(codeOfficiel(e.id, c.section) ? { codeOfficiel: codeOfficiel(e.id, c.section) } : {}),
    })),
    misconceptions: [],
    declicIds: [],
  };

  mkdirSync(dossier, { recursive: true });
  writeFileSync(chemin, JSON.stringify(chapitre, null, 2) + "\n", "utf8");
  console.log(`✓ ${c.id} — ${liste.length} exigences → ${c.dossier}/chapter.json`);
  ecrits++;
}

if (ecrits > 0) {
  console.log(
    `\n${ecrits} esquisse(s). Aucune ne cite le programme : pour chacune,\n` +
      `  npm run extraits:creer -- <ID>\n` +
      `puis colle le texte officiel du PDF dans le fichier à trous, et\n` +
      `  npm run extraits:importer -- <ID>`,
  );
}
