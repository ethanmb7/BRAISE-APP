// Le fichier à trous des extraits officiels, et son import.
//
//   npm run extraits:creer -- M2-REE        écrit content-briefs/extraits/M2-REE.txt
//   npm run extraits:importer -- M2-REE     le relit dans chapter.json
//
// Pourquoi ce détour. Un modèle de langage qui cite un programme scolaire le cite de mémoire : il
// invente une tournure, ou donne la version de 2019 pour celle de 2026, et rien dans le résultat ne
// le signale. Le seul texte qui fait foi est celui que quelqu'un a copié du PDF officiel. Ce script
// fabrique l'endroit où le coller, et le range au bon endroit ensuite — il ne remplit jamais un
// trou lui-même, et il n'écrase jamais un extrait déjà posé par un vide.
//
// Le format est fait pour être rempli à la main sans se tromper : tout ce qui commence par # est un
// commentaire, « ## <identifiant> » ouvre une exigence, et tout ce qui suit jusqu'à la suivante est
// le texte officiel.
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DOSSIER = join(ROOT, "content-briefs", "extraits");

const args = process.argv.slice(2);
// --verifier : tout ce que ferait --importer, dit à voix haute, sans écrire une ligne.
const mode =
  args.find((a) => a === "--creer" || a === "--importer" || a === "--verifier") ?? "--creer";
const blanc = mode === "--verifier";
const chapitreId = args.find((a) => !a.startsWith("--"));

if (!chapitreId) {
  console.error(
    "Usage : npm run extraits:creer -- M2-REE   |   npm run extraits:importer -- M2-REE",
  );
  process.exit(1);
}

/** Retrouve le chapter.json d'un chapitre, par son id, sans le lister nulle part. */
function trouverChapitre(id) {
  const base = join(ROOT, "src", "content", "courses");
  const pile = [base];
  while (pile.length > 0) {
    const dir = pile.pop();
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) pile.push(p);
      else if (e.name === "chapter.json") {
        const d = JSON.parse(readFileSync(p, "utf8"));
        if (d.id === id) return { chemin: p, data: d };
      }
    }
  }
  return null;
}

const trouve = trouverChapitre(chapitreId);
if (!trouve) {
  console.error(`Chapitre "${chapitreId}" introuvable sous src/content/courses/.`);
  process.exit(1);
}
const { chemin, data } = trouve;
const fichier = join(DOSSIER, `${chapitreId}.txt`);

// ------------------------------------------------------------------------------------------- créer
if (mode === "--creer") {
  const s = data.source ?? {};
  // Régénérer ne doit jamais perdre ce qui a déjà été posé — ni les textes, ni les directives.
  // (Au premier jet, `creer` restaurait les textes et effaçait les @code et @partage : un
  // chapitre complet s'est retrouvé à moitié vide sans que rien ne le signale.)
  const avant = existsSync(fichier) ? lire(fichier) : { extraits: {}, directives: {}, entete: {} };
  const deja = avant.extraits;
  const dejaDir = avant.directives ?? {};
  const lignes = [
    `# Extraits officiels — ${data.title} (${data.id})`,
    "#",
    "# Colle sous chaque exigence le TEXTE OFFICIEL, mot pour mot, depuis le PDF du Bulletin",
    "# officiel. Ne reformule pas, ne résume pas, ne complète pas.",
    "#",
    "# Le « relevé actuel » en commentaire n'est PAS la source : c'est ce qu'il faut remplacer.",
    "#",
    "# ATTENTION — le découpage ci-dessous est le mien, pas celui du texte officiel.",
    "# Les identifiants, et le nombre même d'exigences, viennent de ma transcription du PDF",
    "# (content-briefs/maths-seconde/00-carte-programme.md), que personne n'a relue. Ils peuvent",
    "# être trop nombreux, trop peu nombreux, ou mal découpés — un « Contenu » officiel a parfois",
    "# été coupé en plusieurs pour qu'il y ait une notion par Déclic.",
    "#",
    "# Si le BO contient une exigence qui n'a pas de trou ici, ouvre une section de plus :",
    "#     ## BO26-M2-XXX-YYY-NN",
    "# et colle dessous. L'import te dira qu'elle manque au chapitre.",
    "#",
    "# Les sections marquées « transversale » ne sont pas des exigences de ce chapitre : ce sont",
    "# des compétences d'une autre partie du programme que ce chapitre mobilise. C'est moi qui les",
    "# ai rattachées ici, pas le texte.",
    "# Une exigence laissée vide reste vide — rien n'est écrasé, et son Déclic ne pourra pas être",
    "# validé tant qu'elle le reste.",
    "#",
    `# Source : ${s.bulletin ?? "?"} · NOR ${s.nor ?? "?"} · programme applicable ${s.applicationYear ?? "?"}`,
    "",
    `page: ${avant.entete?.page || s.page || ""}`,
    `archive: ${avant.entete?.archive || s.archive || "content-briefs/_sources/BO26-maths-seconde-annexe-515402.pdf"}`,
    // Le cadre de la section : ce que le programme dit de ce qui est nouveau et de ce qui est hors
    // programme. Réécrit tel quel, sinon une régénération l'effacerait en silence.
    ...(avant.entete?.cadre?.length ? avant.entete.cadre : (s.cadre ?? "").split("\n"))
      .filter(Boolean)
      .map((c) => `cadre: ${c}`),
    "",
  ];
  for (const m of data.mappings ?? []) {
    lignes.push(`## ${m.id}`);
    lignes.push(`# relevé actuel (à remplacer) : ${m.requirement}`);
    if (m.type === "transversal") lignes.push("# (exigence transversale)");
    const dir = dejaDir[m.id] ?? {};
    const code = dir.code ?? m.codeOfficiel;
    const partage = dir.partage ?? m.extraitDe;
    if (code) lignes.push(`@code ${code}`);
    if (partage) lignes.push(`@partage ${partage}`);
    if (dir.facultatif || m.facultatif) lignes.push("@facultatif");
    lignes.push("");
    lignes.push(partage ? "" : (deja[m.id] ?? m.extrait ?? ""));
    lignes.push("");
    lignes.push("");
  }
  mkdirSync(DOSSIER, { recursive: true });
  // Trois sauts de ligne au plus : il faut une ligne vide bien visible où coller, sous chaque
  // exigence, sans que le fichier se transforme en désert.
  writeFileSync(fichier, lignes.join("\n").replace(/\n{4,}/g, "\n\n\n") + "\n", "utf8");

  const vides = (data.mappings ?? []).filter((m) => !m.extrait).length;
  console.log(`\nFichier à trous : content-briefs/extraits/${chapitreId}.txt`);
  console.log(`${data.mappings?.length ?? 0} exigences, dont ${vides} sans extrait officiel.`);
  console.log(`\nQuand c'est collé :  npm run extraits:importer -- ${chapitreId}\n`);
  process.exit(0);
}

// ---------------------------------------------------------------------------------------- importer
// Trois directives, parce que trois faits ne tiennent pas dans un texte collé :
//   @code REE-C1          d'où vient l'extrait dans le programme officiel
//   @partage <id>         cette exigence n'a pas de texte à elle : elle partage celui d'une autre
//   @facultatif           « approfondissement possible », jamais une exigence à couvrir
// Tout le reste d'une section est le texte officiel. Les lignes # sont des commentaires.
function lire(f) {
  const texte = readFileSync(f, "utf8");
  const entete = { cadre: [] };
  const extraits = {};
  const directives = {};
  let courant = null;
  let bloc = [];
  const poser = () => {
    if (courant) {
      const v = bloc.join("\n").trim();
      if (v) extraits[courant] = v;
    }
    bloc = [];
  };
  for (const ligne of texte.split("\n")) {
    const titre = /^##\s+(\S+)\s*$/.exec(ligne);
    if (titre) {
      poser();
      courant = titre[1];
      directives[courant] ??= {};
      continue;
    }
    if (ligne.startsWith("#")) continue;
    const dir = /^@(\w+)\s*(.*)$/.exec(ligne.trim());
    if (dir && courant !== null) {
      directives[courant][dir[1]] = dir[2].trim() || true;
      continue;
    }
    if (courant === null) {
      const kv = /^(page|archive):\s*(.*)$/.exec(ligne);
      if (kv) entete[kv[1]] = kv[2].trim();
      else if (ligne.startsWith("cadre:")) entete.cadre.push(ligne.slice(6).trim());
      continue;
    }
    bloc.push(ligne);
  }
  poser();
  return { entete, extraits, directives };
}

if (!existsSync(fichier)) {
  console.error(
    `Pas de fichier à importer. Lance d'abord : npm run extraits:creer -- ${chapitreId}`,
  );
  process.exit(1);
}

const { entete, extraits, directives } = lire(fichier);
const connus = new Set((data.mappings ?? []).map((m) => m.id));
// Une section du fichier qui ne correspond à aucune exigence du chapitre, c'est soit une faute de
// frappe, soit — et c'est le cas qui compte — une exigence officielle que mon découpage a oubliée.
// On ne devine pas laquelle : on pose ce qu'on sait poser, et on le dit.
const inconnus = [...new Set([...Object.keys(extraits), ...Object.keys(directives)])].filter(
  (id) => !connus.has(id),
);

let posés = 0;
let inchangés = 0;
for (const m of data.mappings ?? []) {
  const d = directives[m.id] ?? {};
  if (d.code) m.codeOfficiel = d.code;
  if (d.facultatif) m.facultatif = true;
  if (d.partage) {
    // L'exigence n'a pas de texte à elle : elle partage celui d'une autre. On retire un extrait
    // recopié s'il y en avait un, pour qu'il n'existe qu'à un seul endroit.
    m.extraitDe = d.partage;
    delete m.extrait;
    continue;
  }
  delete m.extraitDe;
  const v = extraits[m.id];
  if (!v) continue;
  if (m.extrait === v) inchangés++;
  else {
    m.extrait = v;
    posés++;
  }
}
data.source ??= {};
if (entete.page) data.source.page = entete.page;
if (entete.archive) data.source.archive = entete.archive;
if (entete.cadre?.length > 0) data.source.cadre = entete.cadre.join("\n");

// Une référence @partage qui ne pointe sur rien laisserait une exigence sans texte sans que
// personne le voie : on refuse avant d'écrire.
const pendantes = (data.mappings ?? [])
  .filter((m) => m.extraitDe)
  .filter((m) => !(data.mappings ?? []).some((o) => o.id === m.extraitDe && o.extrait));
if (pendantes.length > 0) {
  console.error("\n@partage pointe vers une exigence qui n'a pas de texte officiel :");
  for (const m of pendantes) console.error(`  ${m.id} → ${m.extraitDe}`);
  console.error("Rien n'a été écrit.\n");
  process.exit(1);
}

if (blanc) console.log("\n(--verifier : rien n'a été écrit)");
else writeFileSync(chemin, JSON.stringify(data, null, 2) + "\n", "utf8");

const restants = (data.mappings ?? []).filter((m) => !m.extrait && !m.extraitDe);
const partagées = (data.mappings ?? []).filter((m) => m.extraitDe);
const options = (data.mappings ?? []).filter((m) => m.facultatif);
console.log(`\n${posés} extrait(s) posé(s), ${inchangés} inchangé(s).`);

if (restants.length > 0) {
  console.log(`\nTrous encore vides — ${restants.length} :`);
  for (const m of restants) console.log(`  ${m.id} — ${m.requirement.slice(0, 70)}`);
  console.log("Leurs Déclics ne pourront pas passer à « valide ».");
}

if (inconnus.length > 0) {
  console.log(`\n⚠ ${inconnus.length} section(s) sans exigence correspondante dans le chapitre :`);
  for (const id of inconnus) console.log(`  ${id}`);
  console.log(
    "C'est soit une faute de frappe, soit une exigence officielle absente de mon découpage.\n" +
      "Rien n'a été écrit pour celles-là : dis-le-moi et je les ajoute au chapitre.",
  );
}

if (partagées.length > 0) {
  console.log(`\n${partagées.length} exigence(s) partagent le texte d'une autre :`);
  for (const m of partagées) console.log(`  ${m.id} → ${m.extraitDe}`);
}
if (options.length > 0) {
  console.log(`\n${options.length} approfondissement(s) facultatif(s), jamais à couvrir :`);
  for (const m of options) console.log(`  ${m.id} (${m.codeOfficiel ?? "?"})`);
}

if (restants.length === 0 && inconnus.length === 0) {
  console.log("\nToutes les exigences du chapitre ont leur texte officiel.");
}
console.log("");
if (inconnus.length > 0) process.exitCode = 1;
