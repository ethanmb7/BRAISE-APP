import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { PlaneCurve, PlaneSegment, PlaneVisual } from "@/lib/course/types";
import { smoothPath, toFrame } from "@/lib/course/planeGeometry";

// Un repère du plan, dessiné à partir de données (voir PlaneVisual dans lib/course/types.ts) :
// le quadrillage, les deux axes avec leurs graduations, puis ce que la carte y pose — des points,
// des traits droits, une courbe, une portion d'axe soulignée. Même langage que la droite graduée :
// trait noir épais, remplissage papier, et les accents du reste de l'application.
//
// Ce composant ne calcule aucune mathématique. Une courbe arrive par les points qu'elle traverse,
// une droite par deux de ses points : rien ici n'évalue une expression, et donc rien ici ne peut
// se tromper sur le contenu. Il place et il trace.

const W = 340;
/** Marge autour du cadre : de quoi loger les étiquettes des axes sans les rogner. */
const PAD = 26;
const MIN_H = 180;
const MAX_H = 320;
/** Au-delà, on n'étiquette plus chaque graduation : on en saute. */
const MAX_LABELS = 11;

const fmt = (n: number) =>
  String(Number(n.toFixed(6)))
    .replace("-", "−")
    .replace(".", ",");

/** Les graduations d'un axe, bornes comprises, sans accumuler l'erreur des flottants. */
function ticks(min: number, max: number, step: number): number[] {
  const out: number[] = [];
  const n = Math.round((max - min) / step);
  for (let i = 0; i <= n; i++) out.push(Number((min + i * step).toFixed(6)));
  return out;
}

export function Plane({ visual }: { visual: PlaneVisual }) {
  const reduced = useReducedMotion();
  const arrow = useId();
  const clip = useId();

  const xStep = visual.xStep ?? 1;
  const yStep = visual.yStep ?? 1;
  const spanX = visual.xMax - visual.xMin;
  const spanY = visual.yMax - visual.yMin;

  // Le cadre : largeur fixe, hauteur déduite. En "equal" un carreau est un carré, ce que réclament
  // les vecteurs et les droites ; en "fit" chaque axe remplit la hauteur de confort.
  const boxW = W - 2 * PAD;
  const unit = boxW / spanX;
  const wanted = visual.scales === "fit" ? (MIN_H + MAX_H) / 2 : spanY * unit;
  const boxH = Math.max(MIN_H, Math.min(MAX_H, wanted));
  const height = boxH + 2 * PAD;

  const px = (v: number) => PAD + ((v - visual.xMin) / spanX) * boxW;
  const py = (v: number) => PAD + boxH - ((v - visual.yMin) / spanY) * boxH;
  const at = (p: { x: number; y: number }) => ({ x: px(p.x), y: py(p.y) });
  const box = { x0: PAD, y0: PAD, x1: PAD + boxW, y1: PAD + boxH };

  const xs = ticks(visual.xMin, visual.xMax, xStep);
  const ys = ticks(visual.yMin, visual.yMax, yStep);
  // Les axes ne sont dessinés que s'ils traversent le cadre ; sinon le repère est un simple cadre
  // quadrillé, ce qui est le cas d'une courbe qui vit loin de l'origine.
  const hasXAxis = visual.yMin <= 0 && visual.yMax >= 0;
  const hasYAxis = visual.xMin <= 0 && visual.xMax >= 0;
  const axisY = hasXAxis ? py(0) : PAD + boxH;
  const axisX = hasYAxis ? px(0) : PAD;

  const everyX = Math.max(1, Math.ceil(xs.length / MAX_LABELS));
  const everyY = Math.max(1, Math.ceil(ys.length / MAX_LABELS));

  const points = visual.points ?? [];
  const segments = visual.segments ?? [];
  const curves = visual.curves ?? [];

  const trace = (i: number, delay = 0) =>
    reduced
      ? {}
      : {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 1 },
          transition: { duration: 0.55, delay: delay + 0.08 * i, ease: "easeOut" as const },
        };
  const pop = (i: number, delay = 0) =>
    reduced
      ? {}
      : {
          initial: { scale: 0, opacity: 0 },
          animate: { scale: 1, opacity: 1 },
          transition: {
            type: "spring" as const,
            stiffness: 420,
            damping: 18,
            delay: delay + 0.06 * i,
          },
        };

  // Une étiquette posée sur un point du bord sortirait du viewBox et serait coupée net. Le liseré
  // papier lui permet de chevaucher le cadre sans gêner ; être hors de l'image, non.
  const inside = (x: number, y: number) => ({
    x: Math.max(6, Math.min(W - 6, x)),
    y: Math.max(13, Math.min(height - 5, y)),
  });

  const segmentEnds = (s: PlaneSegment) => {
    const a = at(s.from);
    const b = at(s.to);
    if (s.kind !== "line") return [a, b] as const;
    const cut = toFrame(a, b, box);
    return cut ?? ([a, b] as const);
  };

  const curvePath = (c: PlaneCurve) => smoothPath([...c.points].sort((a, b) => a.x - b.x).map(at));

  return (
    <svg
      className="course-plane"
      viewBox={`0 0 ${W} ${height}`}
      role="img"
      aria-label={visual.ariaLabel}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <marker
          id={arrow}
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
        >
          <path className="course-plane-head" d="M 0 1 L 9 5 L 0 9 z" />
        </marker>
        <clipPath id={clip}>
          <rect x={box.x0} y={box.y0} width={boxW} height={boxH} />
        </clipPath>
      </defs>

      <g aria-hidden="true">
        <rect
          className="course-plane-paper"
          x={box.x0}
          y={box.y0}
          width={boxW}
          height={boxH}
          rx={6}
        />

        {/* le quadrillage : un carreau par graduation, assez pâle pour qu'on compte dessus sans
            jamais le lire avant ce qu'on y a posé */}
        {xs.map((v) => (
          <line
            key={`gx${v}`}
            className="course-plane-grid"
            x1={px(v)}
            y1={box.y0}
            x2={px(v)}
            y2={box.y1}
          />
        ))}
        {ys.map((v) => (
          <line
            key={`gy${v}`}
            className="course-plane-grid"
            x1={box.x0}
            y1={py(v)}
            x2={box.x1}
            y2={py(v)}
          />
        ))}

        {/* la portion d'axe dont on parle */}
        {visual.xBand && (
          <g>
            <rect
              className="course-plane-band"
              x={Math.min(px(visual.xBand.from), px(visual.xBand.to))}
              y={axisY - 7}
              width={Math.abs(px(visual.xBand.to) - px(visual.xBand.from))}
              height={14}
              rx={7}
            />
            {visual.xBand.label && (
              // Sous le cadre, et non sous la bande : collée à l'axe elle tombait pile sur les
              // graduations, et on lisait « croissante » par-dessus « 2 » et « 3 ».
              <text
                className="course-plane-band-label"
                x={inside((px(visual.xBand.from) + px(visual.xBand.to)) / 2, 0).x}
                y={box.y1 + 17}
                textAnchor="middle"
              >
                {visual.xBand.label}
              </text>
            )}
          </g>
        )}

        {/* les axes, avec leur flèche du côté où ça grandit */}
        {hasXAxis && (
          <>
            <line
              className="course-plane-axis"
              x1={box.x0}
              y1={axisY}
              x2={box.x1 + 11}
              y2={axisY}
              markerEnd={`url(#${arrow})`}
            />
            <text className="course-plane-axis-name" x={box.x1 + 13} y={axisY - 8}>
              x
            </text>
          </>
        )}
        {hasYAxis && (
          <>
            <line
              className="course-plane-axis"
              x1={axisX}
              y1={box.y1}
              x2={axisX}
              y2={box.y0 - 11}
              markerEnd={`url(#${arrow})`}
            />
            <text className="course-plane-axis-name" x={axisX + 9} y={box.y0 - 10}>
              y
            </text>
          </>
        )}

        {/* les graduations chiffrées. Le 0 n'est écrit qu'une fois, sous l'origine. */}
        {xs.map((v, i) =>
          i % everyX !== 0 || (v === 0 && hasYAxis) ? null : (
            <text
              key={`lx${v}`}
              className="course-plane-tick-label"
              x={px(v)}
              y={Math.min(axisY + 17, box.y1 + 17)}
              textAnchor="middle"
            >
              {fmt(v)}
            </text>
          ),
        )}
        {ys.map((v, i) =>
          i % everyY !== 0 || (v === 0 && hasXAxis) ? null : (
            <text
              key={`ly${v}`}
              className="course-plane-tick-label"
              x={Math.max(axisX - 7, box.x0 - 7)}
              y={py(v) + 4}
              textAnchor="end"
            >
              {fmt(v)}
            </text>
          ),
        )}
        {hasXAxis && hasYAxis && (
          <text className="course-plane-tick-label" x={axisX - 7} y={axisY + 16} textAnchor="end">
            0
          </text>
        )}

        {/* ce que la carte pose : d'abord les courbes, puis les traits, puis les points — un point
            doit rester lisible par-dessus ce qui le traverse */}
        <g clipPath={`url(#${clip})`}>
          {curves.map((c, i) => (
            <motion.path
              key={`c${i}`}
              className="course-plane-curve"
              d={curvePath(c)}
              {...trace(i, 0.1)}
            />
          ))}
          {segments.map((s, i) => {
            const [a, b] = segmentEnds(s);
            return (
              <motion.line
                key={`s${i}`}
                className={`course-plane-segment${s.dashed ? " is-dashed" : ""}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                markerEnd={s.kind === "vector" ? `url(#${arrow})` : undefined}
                {...trace(i, 0.2)}
              />
            );
          })}
        </g>

        {/* l'étiquette d'un trait, posée à son milieu, hors du clip pour rester entière */}
        {segments.map((s, i) => {
          if (!s.label) return null;
          const [a, b] = segmentEnds(s);
          const at2 = inside((a.x + b.x) / 2 + 10, (a.y + b.y) / 2 - 8);
          return (
            <text key={`sl${i}`} className="course-plane-label" x={at2.x} y={at2.y}>
              {s.label}
            </text>
          );
        })}
        {curves.map((c, i) => {
          if (!c.label) return null;
          const last = at(c.points[c.points.length - 1]);
          const at2 = inside(last.x - 6, last.y - 10);
          return (
            <text
              key={`cl${i}`}
              className="course-plane-label"
              x={at2.x}
              y={at2.y}
              textAnchor="end"
            >
              {c.label}
            </text>
          );
        })}

        {/* les pointillés de lecture : le geste même de lire une image sur la courbe */}
        {points.map((p, i) => {
          if (!p.read) return null;
          const q = at(p);
          return (
            <g key={`r${i}`} className="course-plane-read">
              {(p.read === "x" || p.read === "both") && (
                <line x1={q.x} y1={q.y} x2={q.x} y2={axisY} />
              )}
              {(p.read === "y" || p.read === "both") && (
                <line x1={q.x} y1={q.y} x2={axisX} y2={q.y} />
              )}
            </g>
          );
        })}

        {points.map((p, i) => {
          const q = at(p);
          return (
            <g key={`p${i}`}>
              <motion.circle
                className={`course-plane-point${p.muted ? " is-muted" : ""}`}
                cx={q.x}
                cy={q.y}
                r={5.5}
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
                {...pop(i, 0.3)}
              />
              {p.label && (
                <text
                  className="course-plane-label"
                  x={inside(q.x + 9, q.y - 9).x}
                  y={inside(q.x + 9, q.y - 9).y}
                >
                  {p.label}
                </text>
              )}
            </g>
          );
        })}

        <rect
          className="course-plane-frame"
          x={box.x0}
          y={box.y0}
          width={boxW}
          height={boxH}
          rx={6}
        />
      </g>
    </svg>
  );
}
