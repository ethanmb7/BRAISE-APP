// La géométrie du repère, à part du composant qui le dessine : ce sont les deux seuls endroits de
// la figure où un calcul peut se tromper, et un calcul qui peut se tromper se teste.

/** Un point du dessin, en pixels du SVG. */
export type Pt = { x: number; y: number };

/**
 * Une courbe lisse passant par tous ses points, en Catmull-Rom converti en cubiques.
 *
 * Une polyligne ferait des angles là où une courbe de cours n'en a pas, et l'élève lirait ces
 * angles comme du contenu — un point anguleux, ça veut dire quelque chose. Un seul point : rien à
 * tracer. Deux : un segment, qui est déjà la courbe exacte.
 */
export function smoothPath(pts: Pt[]): string {
  if (pts.length < 2) return "";
  if (pts.length === 2) return `M ${pts[0].x} ${pts[0].y} L ${pts[1].x} ${pts[1].y}`;
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    // Tension 1/6 : la conversion Catmull-Rom → Bézier usuelle, celle qui ne dépasse pas.
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

/**
 * Les deux bouts d'une droite entière : on prolonge le segment donné jusqu'aux bords du cadre.
 *
 * On coupe contre les quatre côtés et on garde les deux intersections qui tombent sur le cadre.
 * Rend `null` quand les deux points donnés sont confondus — une droite demande deux points.
 */
export function toFrame(
  from: Pt,
  to: Pt,
  box: { x0: number; y0: number; x1: number; y1: number },
): [Pt, Pt] | null {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (dx === 0 && dy === 0) return null;
  // Le paramètre t le long de la droite, borné par chaque côté du cadre.
  let tMin = -Infinity;
  let tMax = Infinity;
  const borne = (d: number, p: number, lo: number, hi: number) => {
    if (d === 0) return p >= lo && p <= hi;
    const a = (lo - p) / d;
    const b = (hi - p) / d;
    tMin = Math.max(tMin, Math.min(a, b));
    tMax = Math.min(tMax, Math.max(a, b));
    return true;
  };
  if (!borne(dx, from.x, box.x0, box.x1)) return null;
  if (!borne(dy, from.y, box.y0, box.y1)) return null;
  if (tMin > tMax) return null;
  return [
    { x: from.x + dx * tMin, y: from.y + dy * tMin },
    { x: from.x + dx * tMax, y: from.y + dy * tMax },
  ];
}
