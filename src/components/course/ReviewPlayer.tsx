import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Sparkles, X } from "lucide-react";
import { DeclicAsk, DeclicTile } from "@/components/declic/shared";
import { MathText } from "@/components/course/MathText";
import { sfx } from "@/lib/sound";
import { courseProgressStore } from "@/lib/course/progressStore";
import { answerReviewCard } from "@/lib/course/session";
import { daysUntil, soonestDue } from "@/lib/course/review";
import type { ReviewAnswer, ReviewItem } from "@/lib/course/types";

const CARD_SPRING = { type: "spring", stiffness: 420, damping: 26 } as const;

/** Carré / Intox on review cards: Braise states a claim, the student says whether it holds.
 *  Every answer is saved with its spaced-repetition schedule (lib/course/session.ts); points are
 *  not granted yet — the economy decides that later, from the reward each answer reports. Used for
 *  a whole deck, for a chapter's mixed review, and with two cards for the quick situations after a
 *  validation. */
export function ReviewPlayer({
  items,
  heading,
  soundOn,
  onDone,
}: {
  items: ReviewItem[];
  heading: string;
  soundOn: boolean;
  onDone: (correct: number) => void;
}) {
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [given, setGiven] = useState<ReviewAnswer | null>(null);
  const [hits, setHits] = useState(0);

  const finished = index >= items.length;
  const item = items[index];
  const card = item?.card;

  const motionProps = reducedMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0, pointerEvents: "none" as const },
      }
    : {
        initial: { opacity: 0, y: 26, scale: 0.97 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: -38, rotate: -2, scale: 0.95, pointerEvents: "none" as const },
        transition: CARD_SPRING,
      };

  const answer = (choice: ReviewAnswer) => {
    if (given || !item) return;
    const result = answerReviewCard(item.def, item.deck, item.card, choice, courseProgressStore);
    // Inside a course it is Braise's review, not a verdict: a miss gets the soft "hm".
    sfx[result.correct ? "correct" : "soft"](soundOn);
    setGiven(choice);
    if (result.correct) setHits((h) => h + 1);
  };

  const next = () => {
    sfx.tap(soundOn);
    setGiven(null);
    setIndex((i) => i + 1);
  };

  if (finished) {
    // La prochaine échéance de la série, pas celle d'un seul deck : un mélange en traverse
    // plusieurs, et annoncer la date d'un seul serait faux pour toutes les autres cartes.
    const etats = courseProgressStore.get().reviewCards;
    const decks = [...new Map(items.map((i) => [i.deck.id, i.deck])).values()];
    const dates = decks.map((d) => soonestDue(d, etats)).filter((t): t is number => t !== null);
    const soonest = dates.length > 0 ? Math.min(...dates) : null;
    const days = soonest === null ? null : daysUntil(soonest, Date.now());
    return (
      <div className="declic-stage declic-stage--declic">
        <motion.div className="declic-step" {...motionProps}>
          <DeclicAsk mood="proud" scene="reveal" bubbleClassName="course-bubble">
            <MathText
              text={`🔥 ${hits} sur ${items.length}.\n${
                days === null || days === 0
                  ? "Ces cartes reviendront très vite."
                  : `On te les remontre dans ${days} jour${days > 1 ? "s" : ""}, pour voir ce qui est resté.`
              }`}
            />
          </DeclicAsk>
          <button type="button" className="declic-cta" onClick={() => onDone(hits)}>
            Terminer <ArrowRight size={18} />
          </button>
        </motion.div>
      </div>
    );
  }

  const correct = given !== null && given === card.answer;
  const tileState = (value: ReviewAnswer) =>
    given === null ? "idle" : given === value ? (correct ? "correct" : "wrong") : "idle";

  return (
    <div className="declic-stage declic-stage--question">
      <div className="declic-hud">
        <div className="declic-hud-copy">
          <span className="declic-hud-brand">
            <Sparkles size={13} /> {heading}
          </span>
          <b>Carré ou Intox</b>
        </div>
        <span className="declic-hud-count">
          {index + 1}/{items.length}
        </span>
        <div
          className="declic-hud-track"
          role="progressbar"
          aria-label="Progression de la révision"
          aria-valuemin={1}
          aria-valuemax={items.length}
          aria-valuenow={index + 1}
        >
          <motion.span
            animate={{ width: `${((index + (given ? 1 : 0.5)) / items.length) * 100}%` }}
            transition={{ duration: reducedMotion ? 0 : 0.3 }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={card.id} className="declic-step" {...motionProps}>
          <DeclicAsk
            scene="question"
            mood={given === null ? "eager" : correct ? "proud" : "hesitant"}
            bump={given === null ? undefined : correct ? "correct" : "wrong"}
            bubbleClassName="course-bubble"
          >
            <MathText text={card.statement} />
          </DeclicAsk>

          <div className="declic-choices course-choices course-choices--duo">
            {(
              [
                { value: "carre", label: "Carré", hint: "c’est vrai", Icon: Check },
                { value: "intox", label: "Intox", hint: "c’est faux", Icon: X },
              ] as const
            ).map(({ value, label, hint, Icon }) => (
              <DeclicTile
                key={value}
                className="course-tile course-tile--duo"
                state={tileState(value)}
                disabled={given !== null}
                ariaLabel={`${label} — ${hint}`}
                onClick={() => answer(value)}
                label={
                  <>
                    <Icon size={20} strokeWidth={3} aria-hidden="true" />
                    <span className="course-tile-label">{label}</span>
                  </>
                }
              />
            ))}
          </div>

          {given !== null && (
            <>
              <p className="declic-bubble declic-bubble--reaction course-bubble" aria-live="polite">
                <MathText text={correct ? card.feedback.correct : card.feedback.incorrect} />
              </p>
              <button type="button" className="declic-cta" onClick={next}>
                {index + 1 < items.length ? "Carte suivante" : "Voir le bilan"}{" "}
                <ArrowRight size={18} />
              </button>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
