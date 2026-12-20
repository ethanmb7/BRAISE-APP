// Le mélange d'une série.
//
// Deux cartes de suite sur la même notion, l'élève n'a plus rien à décider : il sait déjà quelle
// méthode appliquer, puisque c'était celle d'avant. Ce qu'on veut travailler est précisément ce
// choix-là — reconnaître de quoi parle la question avant de répondre. C'est la différence entre
// s'exercer et réviser, et c'est le seul réglage de Réviser qui tient à l'ordre des cartes plutôt
// qu'à leur contenu.
//
// Tout est pur ici : la fonction reçoit des cartes et une clé, elle rend un ordre. Aucun hasard
// implicite, pour qu'un test dise toujours la même chose.

/** Ce qu'on refuse de voir deux fois de suite : le Déclic d'où vient la carte, sinon son chapitre. */
export type Notion = string;

/**
 * Réordonne pour qu'une notion ne revienne jamais juste après elle-même, tant que c'est possible.
 *
 * Gourmand : à chaque pas on prend la notion qui en a le plus en réserve parmi celles qui ne sont
 * pas celle qu'on vient de poser. C'est l'ordre qui espace le plus la notion dominante ; quand une
 * notion pèse plus que la moitié de la série, aucun ordre ne peut l'éviter et elle se répète le
 * moins possible.
 *
 * `poids` départage deux notions à égalité : le plus petit passe devant. On s'en sert pour que la
 * série ne commence pas par sa carte la plus dure — une série qui ouvre sur le mur est une série
 * qu'on referme.
 */
export function entrelacer<T>(
  cartes: T[],
  notionDe: (c: T) => Notion,
  poids: (c: T) => number = () => 0,
): T[] {
  if (cartes.length < 3) return [...cartes];

  const paquets = new Map<Notion, T[]>();
  for (const c of cartes) {
    const k = notionDe(c);
    const p = paquets.get(k);
    if (p) p.push(c);
    else paquets.set(k, [c]);
  }
  // Dans chaque paquet, le plus léger sort en premier. Tri stable : à poids égal, l'ordre reçu.
  for (const p of paquets.values()) p.sort((a, b) => poids(a) - poids(b));

  const out: T[] = [];
  let precedente: Notion | null = null;
  while (out.length < cartes.length) {
    let choisie: Notion | null = null;
    let reste = -1;
    let leger = Infinity;
    for (const [k, p] of paquets) {
      if (p.length === 0 || k === precedente) continue;
      // Le paquet le plus fourni d'abord ; à égalité, celui dont la prochaine carte est la plus
      // légère.
      if (p.length > reste || (p.length === reste && poids(p[0]) < leger)) {
        choisie = k;
        reste = p.length;
        leger = poids(p[0]);
      }
    }
    // Il ne reste que la notion qu'on vient de poser : elle pèse plus que tout le reste réuni, et
    // la répéter est le moins mauvais ordre qui existe.
    if (choisie === null) choisie = precedente;
    const paquet = paquets.get(choisie as Notion);
    if (!paquet || paquet.length === 0) break;
    out.push(paquet.shift() as T);
    precedente = choisie;
  }
  return out;
}

/** Combien de fois, dans cet ordre, une notion suit elle-même. Zéro est l'objectif. */
export function repetitions<T>(cartes: T[], notionDe: (c: T) => Notion): number {
  let n = 0;
  for (let i = 1; i < cartes.length; i++) {
    if (notionDe(cartes[i]) === notionDe(cartes[i - 1])) n++;
  }
  return n;
}
