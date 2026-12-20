import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Shuffle } from "lucide-react";
import { useApp } from "@/store";
import { sfx } from "@/lib/sound";
import { TopBar } from "@/components/TopBar";
import { CoursePlayer } from "@/components/course/CoursePlayer";
import { CoursePresentation } from "@/components/course/CoursePresentation";
import { ReviewPlayer } from "@/components/course/ReviewPlayer";
import { StatusChip } from "@/components/course/StatusChip";
import { MathText } from "@/components/course/MathText";
import { displayStatus } from "@/lib/course/engine";
import { courseSlides } from "@/lib/course/slides";
import { daysUntil, dueCards, soonestDue } from "@/lib/course/review";
import { declicsOfChapter, getDeck } from "@/lib/course/registry";
import { MELANGE_SIZE, duesDuChapitre, melangeDuChapitre } from "@/lib/course/melange";
import { DraftBanner } from "@/components/course/DraftBanner";
import { coverageReport } from "@/lib/course/validate";
import { useCourseProgress } from "@/lib/course/useCourseProgress";
import { useScrollMemory } from "@/lib/world/useScroll";
import type { ChapterDef, ReviewItem } from "@/lib/course/types";

type Active =
  | { kind: "declic"; id: string }
  | { kind: "cours"; id: string }
  | { kind: "deck"; id: string }
  | { kind: "melange"; items: ReviewItem[] }
  | null;

const LEVEL_LABEL: Record<ChapterDef["level"], string> = {
  seconde: "Seconde",
  premiere: "Première",
  terminale: "Terminale",
};

const COVERAGE_LABEL = {
  full: "couvert en entier",
  introduced: "introduit",
  introduced_and_practised: "introduit et pratiqué",
} as const;

/** A chapter of the official programme: its Déclics, each with where the student stands, then the
 *  review deck. Built from the chapter's data; a new Déclic shows up here by being added to it. */
export function ChapterView({ chapter }: { chapter: ChapterDef }) {
  const { state, goBack, consumePendingDeclic } = useApp();
  const progress = useCourseProgress();
  const declics = declicsOfChapter(chapter);
  // Réviser peut viser un Déclic précis : une carte ratée vient de celui-là, et le rouvrir est le
  // seul geste proposé. On le lit à la première image plutôt que dans un effet, sinon la liste du
  // chapitre s'affiche un instant avant d'être remplacée — l'élève verrait un écran clignoter là
  // où il a demandé une seule chose.
  const [active, setActive] = useState<Active>(() => {
    const aimed = state.pendingDeclicId;
    return aimed && declics.some((d) => d.id === aimed) ? { kind: "declic", id: aimed } : null;
  });
  // Consommé dans tous les cas, même si le Déclic visé n'est pas de ce chapitre : un id qui reste
  // en mémoire rouvrirait ce Déclic à la prochaine ouverture d'un chapitre, sans que rien ne
  // l'ait demandé.
  useEffect(() => {
    if (state.pendingDeclicId) consumePendingDeclic();
    // Une seule fois, à l'arrivée : c'est l'intention du passage, pas un état à suivre.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Ouvrir un Déclic ou une révision depuis le bas de la liste ouvrait l'écran déjà déroulé : la
  // barre de progression naissait sous la barre de titre, qui est collante, et la première carte
  // arrivait au milieu. Chaque sous-écran s'ouvre donc en haut ; revenir rend à la liste la
  // position qu'on y avait laissée, ce qui est l'inverse exact du même réglage.
  useScrollMemory(active ? null : `chapitre:${chapter.id}`);
  const now = Date.now();

  if (active?.kind === "declic") {
    const def = declics.find((d) => d.id === active.id);
    const deck = def ? getDeck(def.deckId) : undefined;
    if (def && deck) {
      return (
        <div>
          <TopBar title={def.title} onBack={() => setActive(null)} />
          <div className="view is-active">
            <CoursePlayer
              def={def}
              deck={deck}
              soundOn={state.soundOn}
              onExit={() => setActive(null)}
            />
          </div>
        </div>
      );
    }
  }

  if (active?.kind === "cours") {
    const def = declics.find((d) => d.id === active.id);
    if (def) {
      return (
        <div>
          <TopBar title={def.title} onBack={() => setActive(null)} />
          <div className="view is-active">
            <CoursePresentation
              def={def}
              soundOn={state.soundOn}
              onStart={() => setActive({ kind: "declic", id: def.id })}
            />
          </div>
        </div>
      );
    }
  }

  if (active?.kind === "deck") {
    const deck = getDeck(active.id);
    const def = declics.find((d) => d.deckId === active.id);
    if (deck && def) {
      return (
        <div>
          <TopBar title={deck.title} onBack={() => setActive(null)} />
          <div className="view is-active">
            <ReviewPlayer
              items={deck.cards.map((card) => ({ def, deck, card }))}
              heading="Révision"
              soundOn={state.soundOn}
              onDone={() => setActive(null)}
            />
          </div>
        </div>
      );
    }
  }

  // La série est tirée au moment où on la lance, et gardée telle quelle. La recalculer à chaque
  // rendu serait un piège : répondre à une carte la retire des cartes dues, donc la liste se
  // décale sous l'index, et l'élève voit la carte suivante avec le retour de la précédente.
  if (active?.kind === "melange" && active.items.length > 0) {
    return (
      <div>
        <TopBar title={`${chapter.title} — mélange`} onBack={() => setActive(null)} />
        <div className="view is-active">
          <ReviewPlayer
            items={active.items}
            heading="Tout le chapitre"
            soundOn={state.soundOn}
            onDone={() => setActive(null)}
          />
        </div>
      </div>
    );
  }

  const dues = duesDuChapitre(chapter, declics, getDeck, progress.reviewCards, now);
  const report = coverageReport(chapter, declics);

  return (
    <div>
      <TopBar title={chapter.title} onBack={goBack} />
      <div className="view is-active course-chapter">
        <header className="course-chapter-head">
          <span className="course-chapter-kicker">
            {LEVEL_LABEL[chapter.level]} · Programme officiel
          </span>
          <h1>{chapter.title}</h1>
          <p>
            <MathText
              text={`${chapter.source.bulletin} · ${chapter.source.path.slice(-2).join(" › ")}`}
            />
          </p>
        </header>

        <section aria-label="Les Déclics du chapitre" className="course-list">
          {declics.map((def) => {
            const saved = progress.declics[def.id];
            const status = displayStatus(saved);
            const minutes = Math.max(
              1,
              Math.round((def.targetDurationSec[0] + def.targetDurationSec[1]) / 2 / 60),
            );
            const verb =
              status === "not_started"
                ? "Commencer"
                : saved?.completionStatus === "completed"
                  ? "Rejouer"
                  : "Reprendre";
            return (
              <article key={def.id} className="course-item">
                <span className="course-item-num" aria-hidden="true">
                  {def.order}
                </span>
                <div className="course-item-body">
                  <div className="course-item-top">
                    <span className="course-item-kicker">
                      Déclic {String(def.order).padStart(2, "0")}
                    </span>
                    <StatusChip status={status} />
                  </div>
                  <h2>
                    <MathText text={def.title} />
                  </h2>
                  <DraftBanner declic={def} />
                  <p className="course-item-meta">
                    ~{minutes} min · <MathText text={def.objective} />
                  </p>
                  {status === "needs_reinforcement" && (
                    <p className="course-item-note">
                      Quelques points se mélangent encore : la révision de ce Déclic va t’aider.
                    </p>
                  )}
                  <button
                    type="button"
                    className="declic-cta course-item-cta"
                    onClick={() => {
                      sfx.tap(state.soundOn);
                      setActive({ kind: "declic", id: def.id });
                    }}
                  >
                    {verb} <ArrowRight size={18} />
                  </button>
                  {courseSlides(def).length > 0 && (
                    <button
                      type="button"
                      className="declic-link course-item-link"
                      onClick={() => {
                        sfx.tap(state.soundOn);
                        setActive({ kind: "cours", id: def.id });
                      }}
                    >
                      Voir le cours
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>

        {/* Le mélange passe avant les révisions Déclic par Déclic : c'est celui-là qu'on veut
            voir choisi. Il n'apparaît qu'avec au moins deux Déclics et des cartes qui attendent —
            un mélange d'une seule notion n'est pas un mélange, et un chapitre à jour n'a rien à
            proposer. */}
        {declics.length > 1 && dues > 1 && (
          <section className="course-item course-item--deck course-item--melange">
            <span className="course-item-num" aria-hidden="true">
              <Shuffle size={20} />
            </span>
            <div className="course-item-body">
              <div className="course-item-top">
                <span className="course-item-kicker">Révision · tout le chapitre</span>
              </div>
              <h2>Tout mélangé</h2>
              {/* Le compte annoncé est celui de la série, pas celui du chapitre : dire « 58 à
                  revoir » devant une série de douze est faux, et c'est le genre de petit mensonge
                  qui apprend à ne plus lire les chiffres de l'application. */}
              <p className="course-item-meta">
                {Math.min(dues, MELANGE_SIZE)} cartes
                {dues > MELANGE_SIZE ? ` sur les ${dues} qui attendent` : ""}, tirées de tous les
                Déclics — jamais deux fois la même notion de suite.
              </p>
              <button
                type="button"
                className="declic-cta course-item-cta"
                onClick={() => {
                  sfx.tap(state.soundOn);
                  setActive({
                    kind: "melange",
                    items: melangeDuChapitre(chapter, declics, getDeck, progress.reviewCards, now),
                  });
                }}
              >
                Mélanger <ArrowRight size={18} />
              </button>
            </div>
          </section>
        )}

        {declics.map((def) => {
          const deck = getDeck(def.deckId);
          if (!deck) return null;
          const due = dueCards(deck, progress.reviewCards, now).length;
          const soonest = soonestDue(deck, progress.reviewCards);
          const seen = deck.cards.filter((c) => progress.reviewCards[c.id]).length;
          const mastered = progress.declics[def.id]?.masteryStatus === "mastered";
          return (
            <section key={deck.id} className="course-item course-item--deck">
              <span className="course-item-num" aria-hidden="true">
                <BookOpen size={20} />
              </span>
              <div className="course-item-body">
                <div className="course-item-top">
                  <span className="course-item-kicker">
                    Révision · Déclic {String(def.order).padStart(2, "0")}
                  </span>
                  {mastered && <StatusChip status="mastered" />}
                </div>
                <h2>
                  <MathText text={deck.title} />
                </h2>
                <p className="course-item-meta">
                  {deck.cards.length} cartes Carré / Intox ·{" "}
                  {seen === 0
                    ? "pas encore commencées"
                    : due > 0
                      ? `${due} à revoir`
                      : soonest
                        ? `prochaine révision dans ${daysUntil(soonest, now)} jour${daysUntil(soonest, now) > 1 ? "s" : ""}`
                        : "à jour"}
                </p>
                <button
                  type="button"
                  className="declic-cta course-item-cta"
                  onClick={() => {
                    sfx.tap(state.soundOn);
                    setActive({ kind: "deck", id: deck.id });
                  }}
                >
                  Réviser <ArrowRight size={18} />
                </button>
              </div>
            </section>
          );
        })}

        <details className="course-coverage">
          <summary>Ce que couvre ce chapitre du programme officiel</summary>
          <ul>
            {report.map((r) => (
              <li key={r.mappingId}>
                <MathText text={r.requirement} />
                <small>
                  {r.mappingId} ·{" "}
                  {r.coveredBy.length === 0
                    ? "pas encore couvert"
                    : r.coveredBy
                        .map((c) => `${c.declicId} (${COVERAGE_LABEL[c.coverage]})`)
                        .join(", ")}
                </small>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </div>
  );
}
