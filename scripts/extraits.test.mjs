// L'aller-retour du fichier à trous, et rien d'autre.
//
// Ce test existe parce que `creer` a effacé en silence, trois fois de suite, ce qu'il était censé
// préserver : d'abord les directives @code et @partage, puis le cadre de la section, puis la page
// et l'archive. À chaque fois le fichier restait plausible, l'import passait, et un chapitre
// perdait la moitié de ce qu'on venait d'y poser. Un fichier à trous qui oublie est pire que pas
// de fichier à trous : on croit avoir collé.
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPT = join(ROOT, "scripts", "extraits.mjs");

/** Un chapitre jetable, dans un dépôt jetable : le vrai contenu n'est jamais touché. */
function chapitreJetable() {
  const racine = mkdtempSync(join(tmpdir(), "extraits-"));
  const dossier = join(racine, "src", "content", "courses", "essai");
  mkdirSync(dossier, { recursive: true });
  mkdirSync(join(racine, "content-briefs", "extraits"), { recursive: true });
  mkdirSync(join(racine, "scripts"), { recursive: true });
  writeFileSync(join(racine, "scripts", "extraits.mjs"), readFileSync(SCRIPT));
  writeFileSync(
    join(dossier, "chapter.json"),
    JSON.stringify(
      {
        id: "T9-ESS",
        subjectId: "maths",
        level: "seconde",
        title: "Essai",
        source: {
          authority: "a",
          programme: "p",
          applicationYear: "2026",
          bulletin: "b",
          nor: "n",
          path: ["x"],
        },
        mappings: [
          { id: "BO-T-1", requirement: "la première", type: "direct" },
          { id: "BO-T-2", requirement: "un morceau de la première", type: "direct" },
          { id: "BO-T-3", requirement: "une facultative", type: "direct" },
        ],
        misconceptions: [],
        declicIds: [],
      },
      null,
      2,
    ),
  );
  return racine;
}

const lancer = (racine, mode) =>
  execFileSync("node", [join(racine, "scripts", "extraits.mjs"), mode, "T9-ESS"], {
    cwd: racine,
    encoding: "utf8",
  });

const chapitre = (racine) =>
  JSON.parse(
    readFileSync(join(racine, "src", "content", "courses", "essai", "chapter.json"), "utf8"),
  );

describe("le fichier à trous", () => {
  it("ne perd rien quand on le régénère après avoir collé", () => {
    const racine = chapitreJetable();
    const fichier = join(racine, "content-briefs", "extraits", "T9-ESS.txt");
    lancer(racine, "--creer");

    // Ce qu'un humain colle : un texte, des codes, un partage, un facultatif, une page, un cadre.
    let txt = readFileSync(fichier, "utf8");
    txt = txt
      .replace(/^page: .*$/m, "page: p. 7")
      .replace(
        /^archive: .*$/m,
        "archive: content-briefs/_sources/x.pdf\ncadre: Toute autre utilisation est hors programme.",
      )
      .replace("## BO-T-1\n", "## BO-T-1\n@code T-C1\n\nLe texte officiel de la première.\n")
      .replace("## BO-T-2\n", "## BO-T-2\n@code T-C1\n@partage BO-T-1\n")
      .replace(
        "## BO-T-3\n",
        "## BO-T-3\n@code T-P1\n@facultatif\n\nUn approfondissement possible.\n",
      );
    writeFileSync(fichier, txt);

    lancer(racine, "--importer");
    // La régénération est le moment dangereux : elle réécrit le fichier depuis le chapitre.
    lancer(racine, "--creer");
    lancer(racine, "--importer");

    const d = chapitre(racine);
    const [m1, m2, m3] = d.mappings;
    expect(m1.extrait).toBe("Le texte officiel de la première.");
    expect(m1.codeOfficiel).toBe("T-C1");
    expect(m2.extraitDe).toBe("BO-T-1");
    expect(m2.extrait).toBeUndefined();
    expect(m3.facultatif).toBe(true);
    expect(m3.extrait).toBe("Un approfondissement possible.");
    expect(d.source.page).toBe("p. 7");
    expect(d.source.archive).toBe("content-briefs/_sources/x.pdf");
    expect(d.source.cadre).toBe("Toute autre utilisation est hors programme.");
  });

  it("refuse d'écrire quand un partage ne pointe nulle part", () => {
    const racine = chapitreJetable();
    const fichier = join(racine, "content-briefs", "extraits", "T9-ESS.txt");
    lancer(racine, "--creer");
    writeFileSync(
      fichier,
      readFileSync(fichier, "utf8").replace("## BO-T-2\n", "## BO-T-2\n@partage BO-T-INEXISTANT\n"),
    );
    expect(() => lancer(racine, "--importer")).toThrow();
    expect(chapitre(racine).mappings[1].extraitDe).toBeUndefined();
  });

  it("ne remplit jamais un trou tout seul", () => {
    const racine = chapitreJetable();
    lancer(racine, "--creer");
    lancer(racine, "--importer");
    // Le relevé `requirement` est là, et il ne devient jamais l'extrait officiel.
    for (const m of chapitre(racine).mappings) expect(m.extrait).toBeUndefined();
  });
});
