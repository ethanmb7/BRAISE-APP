import { useState, useEffect, useMemo, useRef } from "react";
import {
  motion,
  AnimatePresence,
  MotionConfig,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { Flag, Check, X, Zap, BookOpen, ArrowRight } from "lucide-react";
import { useApp } from "@/store";
import { sfx } from "@/lib/sound";
import { fireConfetti, fireMicroConfetti } from "@/lib/confetti";
import { speak, stopSpeaking } from "@/lib/speech";
import { BraiseRecap } from "@/components/BraiseRecap";
import { BraiseMascot } from "@/components/BraiseMascot";
import { CardStack, QuestionCard, AnswerCard } from "@/components/RevisionCards";
import { getAgeGroup, judgePrompt, revisionReaction, verdictTag } from "@/lib/braiseVoice";
import { reportCard } from "@/lib/reports";
import { MASTERED_AT_REPETITIONS, reviewReward, type RewardKind } from "@/lib/progress";
import { FLASHCARDS, SUBJECTS, SUBJECT_SHORT_NAMES } from "@/data";
import type { Flashcard, Confidence, CardReview } from "@/types";
import { visibleRegistry } from "@/lib/course/registry";
import { focusSubjectId } from "@/lib/world/soon";
import { courseProgressStore } from "@/lib/course/progressStore";
import { useCourseProgress } from "@/lib/course/useCourseProgress";
import { recordCourseReview } from "@/lib/course/session";
import {
  claimIsTrue,
  courseCardToFlashcard,
  findCourseCard,
  interleave,
  pickCourseCards,
  type CourseSource,
} from "@/lib/revision/courseCards";
import { readSnapshot, writeSnapshot, type SessionSnapshot } from "@/lib/revisionSession";
import { declicToRevisit } from "@/lib/revision/missedDeclic";
import {
  clearThemeRequest,
  peekThemeRequest,
  themeDeck,
  type ThemeRequest,
} from "@/lib/revision/themeSession";
import { BevelButton } from "@/components/revisions/BevelButton";
import { ClozeStep } from "@/components/revisions/ClozeStep";
import { clozeForChapter } from "@/lib/cloze";
import { SwipeCard, type FlyDir, type Verdict } from "@/components/revisions/SwipeCard";

// Plain direct localStorage key, deliberately outside the app's main progress-sync system
// (src/lib/persist.ts) — that store is a typed, debounced model of account progress (XP,
// streak, completed chapters...), and this is a single one-way "has this device ever seen the
// tutorial" flag with no need to round-trip through that machinery.
const TUTORIAL_SEEN_KEY = "sapie_rev_tutorial_seen";
// Same one-way "seen it once" pattern, for the joker's first-ever charge-complete explainer.
const JOKER_SEEN_KEY = "sapie_joker_seen";

// A daily session is a sprint, not the whole library: ~15 cards, mixed. The deck used to
// serve every due card (26 on a fresh install) with no cap at all.
const SESSION_SIZE = 15;

// Réviser meets the Déclics: a handful of cards from the course decks, where the student had trouble,
// are slipped among the older deck (see lib/revision/courseCards.ts). The look is unchanged.
const courseSource = (): CourseSource => {
  const { chapters, declics, decks } = visibleRegistry();
  return { chapters, declics, decks };
};

// The joker (×2) has to be earned, not free: available on every card at no cost it strictly
// dominated CARRÉ (a rational player never pressed CARRÉ again). It charges with the combo —
// two correct in a row lights it up, using it spends the charge, a miss empties it. Scarcity,
// never a penalty: no negative XP for a teenager.
const JOKER_CHARGE_NEEDED = 2;

// Compact subject tag in the header pill ("⚗️ PHYSIQUE · ÉNERGIE"), not the full display name
// — the pill has to stay one line next to the report/quit buttons.

// Named on the verdict chip, so the number of XP always comes with its reason. "Retrouvée" is the
// moment BRAISE exists for: the card came back after a gap and the student still had it.
const REWARD_REASON: Record<RewardKind, string> = {
  new: "Nouvelle",
  retrieved: "Retrouvée !",
  revenge: "Revanche !",
  practice: "Revue rapide",
};

export function RevisionsView() {
  const { state, reviewCard, getDueCards } = useApp();
  // Bumped on "Enchaîner une autre série" to force a fresh draw below AND, via `key` on
  // SwipeDeck, a full remount — that second part matters as much as the reshuffle: a manual
  // reset of only some state fields could leave a verdict from the previous session showing on
  // the new first card. A remount can't leave anything half-reset.
  const [sessionKey, setSessionKey] = useState(0);

  // "Déjà vu en cours ? Teste-toi d'abord" (island card): the first series is that chapter's own cards.
  // Held in state so the note can be cleared at once; only the first series is a theme, "Enchaîner
  // une autre série" goes back to the usual mix.
  const [themeAsked] = useState<ThemeRequest | null>(() => peekThemeRequest());
  useEffect(() => () => clearThemeRequest(), []);
  const theme = sessionKey === 0 ? themeAsked : null;

  // A fresh, in-progress snapshot (coming back from "Revoir la notion") resumes that exact
  // deck; otherwise a new draw. Read once per session key, so a restart always re-draws.
  const resume = useMemo(
    () => (sessionKey === 0 && !theme ? readSnapshot() : null),
    [sessionKey, theme],
  );

  // One session = SESSION_SIZE cards, drawn once (re-drawn on restart via `sessionKey`) so
  // reviewing a card mid-session can't shift the deck under a running index. Priority, then
  // shuffle: due cards first (spaced repetition), then the subjects the student picked in
  // onboarding (weighted, not exclusive — the Home screen still shows all six decks, and an
  // exclusive filter would make the two screens disagree), then a difficulty nudge by age
  // group. Cards carry a difficulty, not a school grade, so this is the honest limit of
  // "adapted to their level" until the content has a grades field.
  const cards = useMemo(() => {
    if (resume) {
      const byId = new Map(FLASHCARDS.map((c) => [c.id, c]));
      const restored = resume.cardIds
        .map((id) => {
          const old = byId.get(id);
          if (old) return old;
          const fromCourse = findCourseCard(id, courseSource());
          return fromCourse ? courseCardToFlashcard(fromCourse) : undefined;
        })
        .filter((c): c is Flashcard => !!c);
      if (restored.length === resume.cardIds.length) return restored;
    }
    // The island card asked for one chapter: its own cards, tried before any lesson.
    if (theme) {
      const chapterCards = themeDeck(theme.chapterId, courseSource());
      if (chapterCards.length > 0) return chapterCards;
    }
    // A few cards from the Déclics where the student had trouble, if there are any.
    const fromCourse = pickCourseCards(courseSource(), courseProgressStore.get(), Date.now()).map(
      courseCardToFlashcard,
    );
    const dueIds = new Set(getDueCards());
    const chosen = new Set(state.user.subjects);
    // Something matters soon in this subject (see lib/world/soon.ts): it gets more of the session.
    const focus = focusSubjectId(state.soonBy, Date.now());
    const age = getAgeGroup(state.user.level);
    const priority = (c: Flashcard) => {
      let p = Math.random();
      if (dueIds.has(c.id)) p += 2;
      if (chosen.has(c.subject)) p += 0.7;
      if (c.subject === focus) p += 1.2;
      if (age === "college" ? c.level === "easy" : c.level === "hard") p += 0.3;
      return p;
    };
    const picked = [...FLASHCARDS]
      .map((c) => ({ c, p: priority(c) }))
      .sort((a, b) => b.p - a.p)
      .slice(0, SESSION_SIZE - fromCourse.length)
      .map(({ c }) => c);
    for (let i = picked.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [picked[i], picked[j]] = [picked[j], picked[i]];
    }
    return interleave(picked, fromCourse);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionKey, resume]);
  // Whether this series really is the chapter's (a chapter without cards falls back to the usual mix).
  const themed = !!theme && cards.length > 0 && cards.every((c) => c.chapterId === theme.chapterId);
  // A chapter tried before any lesson opens on its sentence to complete, then the cards.
  const cloze = themed && theme ? clozeForChapter(theme.chapterId) : undefined;
  const [clozeDone, setClozeDone] = useState(false);

  // A card of the older deck is saved with the older schedule; a card from a Déclic is saved in the course
  // service (its schedule, the Déclic's mastery, the wrong idea it counted) and pays the same points.
  const { addXp, setTab } = useApp();
  const onReview = (card: Flashcard, confidence: Confidence) => {
    if (!card.course) return reviewCard(card.id, confidence);
    const found = findCourseCard(card.id, courseSource());
    if (!found) return;
    const { reward } = recordCourseReview(
      found.def,
      found.deck,
      found.card,
      confidence === "sure",
      courseProgressStore,
    );
    if (confidence === "sure" && reward.xp > 0) addXp(reward.xp);
  };

  if (cloze && !clozeDone) {
    return (
      <div className="view is-active rev-view">
        <MotionConfig reducedMotion="user">
          <ClozeStep
            card={cloze}
            soundOn={state.soundOn}
            onDone={(sure) => {
              // Saved like any card, but without points: nothing the student cannot see the reason of.
              reviewCard(cloze.id, sure ? "sure" : "not-sure", false);
              setClozeDone(true);
            }}
            onQuit={() => {
              writeSnapshot(null);
              setTab("home");
            }}
          />
        </MotionConfig>
      </div>
    );
  }

  return (
    <div className="view is-active rev-view">
      {/* "user": follows the OS/browser prefers-reduced-motion setting, not a manual toggle —
          transform-based animations (scale/rotate/x/y: the card punch, the Suivant pulse, the
          win shiver, drag tilt, the strike-through draw) snap straight to their end state
          instead of animating; opacity crossfades (the subject-colour stage, card entrances)
          still run, since those carry real information and aren't the vestibular-triggering
          kind this setting exists for. */}
      <MotionConfig reducedMotion="user">
        <SwipeDeck
          key={sessionKey}
          cards={cards}
          theme={themed ? theme : null}
          resume={resume && resume.cardIds.length === cards.length ? resume : null}
          soundOn={state.soundOn}
          onReview={onReview}
          onRestartSession={() => {
            writeSnapshot(null);
            setSessionKey((k) => k + 1);
          }}
        />
      </MotionConfig>
    </div>
  );
}

function SwipeDeck({
  cards,
  theme,
  resume,
  soundOn,
  onReview,
  onRestartSession,
}: {
  cards: Flashcard[];
  /** Set when the series is one chapter tried before any lesson ("déjà vu en cours"). */
  theme: ThemeRequest | null;
  resume: SessionSnapshot | null;
  soundOn: boolean;
  onReview: (card: Flashcard, c: Confidence) => void;
  onRestartSession: () => void;
}) {
  const { state, addXp, updateBestCombo, setTab, openLesson } = useApp();
  // The schedule of a card lives with its method: the older store, or the course service.
  const courseProgress = useCourseProgress();
  const reviewOf = (c: Flashcard): CardReview | undefined =>
    c.course ? courseProgress.reviewCards[c.id]?.review : state.cardReviews[c.id];
  const voiceCtx = { personality: state.user.personality, age: getAgeGroup(state.user.level) };
  // Confetti isn't a transform MotionConfig can neuter (it's a canvas particle burst, not a
  // framer animation) — gated explicitly. The verdict is still fully communicated without it
  // (colour, chips, text), so skipping it under reduced motion loses nothing but the flourish.
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(resume?.index ?? 0);
  const [isTrueAnswer, setIsTrueAnswer] = useState(true);
  const [judged, setJudged] = useState(false);
  // The verdict itself, the instant it lands — colours the card's fly-out border later, when
  // `flying` turns truthy on "next".
  const [judgedMode, setJudgedMode] = useState<Verdict | null>(null);
  const [wasCorrect, setWasCorrect] = useState(false);
  // "Je sais plus" is neither a hit nor a miss: its own soft colour and its own word.
  const [wasUnsure, setWasUnsure] = useState(false);
  const [flying, setFlying] = useState(false);
  const [flyDir, setFlyDir] = useState<FlyDir>("right");
  // Verdict feedback: emoji tag, Braise's line, and the XP won (0 on a miss) — rendered
  // inside the answer card (verdict bar on top, Braise's line as footer).
  const [feedback, setFeedback] = useState<{
    tag: string;
    text: string;
    xp: number;
    reason?: string;
  } | null>(null);
  // Picked once per card (in the index effect), not in render — byCombo() draws at random,
  // so reading it during render would reshuffle the wording on every re-render mid-card.
  const [prompt, setPrompt] = useState("");
  const [combo, setCombo] = useState(resume?.combo ?? 0);
  const [maxCombo, setMaxCombo] = useState(resume?.maxCombo ?? 0);
  const [xpEarned, setXpEarned] = useState(resume?.xpEarned ?? 0);
  const [reviewed, setReviewed] = useState(resume?.reviewed ?? 0);
  const [wrongCount, setWrongCount] = useState(resume?.wrongCount ?? 0);
  // Les Déclics derrière les cartes ratées de la série, un id par ratage. Le récap s'en sert pour
  // proposer de rouvrir celui où ça a le plus glissé, au lieu de laisser l'élève chercher lui-même
  // d'où venait la carte.
  const [missedDeclics, setMissedDeclics] = useState<string[]>(resume?.missedDeclics ?? []);
  const [speaking, setSpeaking] = useState(false);
  const [typing, setTyping] = useState(true);
  const [reported, setReported] = useState(false);
  // The flag swapping to a checkmark was the only feedback reporting a card ever gave — no
  // word confirming the tap actually did something. This is a one-shot toast, not a persistent
  // label (the checkmark already stays), so a plain effect tied to the click is enough — no
  // need for the joker burst's "survives a remount" trick, this button never unmounts mid-card.
  const [showReportTip, setShowReportTip] = useState(false);
  useEffect(() => {
    if (!showReportTip) return;
    const t = setTimeout(() => setShowReportTip(false), 2200);
    return () => clearTimeout(t);
  }, [showReportTip]);
  // Joker: `jokerCharge` counts consecutive correct answers toward JOKER_CHARGE_NEEDED;
  // `armed` is the player's "sûr de moi" declaration for THIS card, applied to whichever
  // verdict they give next (INTOX or CARRÉ — it used to be accept-only, so you could never
  // bet on catching a lie).
  const [jokerCharge, setJokerCharge] = useState(resume?.jokerCharge ?? 0);
  const [armed, setArmed] = useState(false);
  // A chapter tried before any lesson has no joker: the middle slot is "Je sais plus" instead.
  const jokerReady = !theme && jokerCharge >= JOKER_CHARGE_NEEDED;
  // The charge completing and `judged` flipping true happen in the very same commit (both set
  // inside judge()), which swaps the dock to its "next" state before the joker button — and
  // the burst ring on it — ever gets to render. A plain `{jokerReady && <ring/>}` would not
  // only miss that first moment, it would then wrongly replay on every later card as long as
  // the joker stays unspent (the verdict dock fully remounts each card, so a freshly-true
  // condition there looks identical to a genuinely new charge either way). This flag survives
  // that remount instead: it flips true exactly once per charge-up and clears itself shortly
  // after, so the ring fires on the very next moment the joker button is actually on screen —
  // normally the next card — and never again until the joker is spent and earned afresh.
  const [jokerJustCharged, setJokerJustCharged] = useState(false);
  // First-time-only explainer: the burst ring above tells a RETURNING player something just
  // happened; a first-time player needs the sentence too, or the button just silently changed
  // colour for no stated reason. Persisted like the swipe tutorial below — seen once, never
  // shown again on this device.
  const [jokerExplainerSeen, setJokerExplainerSeen] = useState(() => {
    try {
      return localStorage.getItem(JOKER_SEEN_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [showJokerExplainer, setShowJokerExplainer] = useState(false);
  const jokerWasReady = useRef(false);
  // Read, never a dependency: `jokerExplainerSeen` used to sit in the effect below's own
  // dependency array, so calling `setJokerExplainerSeen(true)` from inside it re-ran the very
  // same effect before the 700ms reset timeout it had just scheduled ever fired — React's cleanup
  // cancelled that timeout on the way to the re-run, and the re-run's own guard (jokerReady still
  // true, jokerWasReady.current already true) never rescheduled it. `jokerJustCharged` stayed
  // true forever after a player's very first real charge. Mirroring the value in a ref lets the
  // effect check it without depending on it, so setting it can't cancel its own timeout anymore.
  const jokerExplainerSeenRef = useRef(jokerExplainerSeen);
  useEffect(() => {
    jokerExplainerSeenRef.current = jokerExplainerSeen;
  }, [jokerExplainerSeen]);
  useEffect(() => {
    if (jokerReady && !jokerWasReady.current) {
      setJokerJustCharged(true);
      const t = setTimeout(() => setJokerJustCharged(false), 700);
      if (!jokerExplainerSeenRef.current) {
        setShowJokerExplainer(true);
        setJokerExplainerSeen(true);
      }
      jokerWasReady.current = jokerReady;
      return () => clearTimeout(t);
    }
    jokerWasReady.current = jokerReady;
  }, [jokerReady]);
  useEffect(() => {
    if (!jokerExplainerSeen) return;
    try {
      localStorage.setItem(JOKER_SEEN_KEY, "1");
    } catch {
      // ignore quota/availability errors, same defensive pattern as lib/persist.ts
    }
  }, [jokerExplainerSeen]);
  // Only counts down once the joker button is actually back on screen (`!judged` — the dock
  // swaps away from the verdict row the instant a card is answered, same timing quirk as
  // jokerJustCharged above): a player who lingers on the previous card's feedback still gets
  // the full read, instead of a countdown that finishes before they ever see the bubble.
  useEffect(() => {
    if (!showJokerExplainer || judged) return;
    const t = setTimeout(() => setShowJokerExplainer(false), 3500);
    return () => clearTimeout(t);
  }, [showJokerExplainer, judged]);
  // First-card-only swipe tutorial. Dismissed permanently the moment the player does anything
  // — starts a drag or taps a verdict button. Seeded from localStorage (lazy initializer, read
  // exactly once per mount) so a returning player never sees it again once they've dismissed
  // it a single time in their life.
  const [tutorialDismissed, setTutorialDismissed] = useState(() => {
    try {
      return localStorage.getItem(TUTORIAL_SEEN_KEY) === "1";
    } catch {
      return false;
    }
  });

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  // The drag previews the button it's about to press: as the card leans right, CARRÉ lifts
  // (scale) and INTOX does the same on the left — the same idea as the swipe preview on the
  // big dating/learning apps, and it keeps the verdict words off the cards while dragging.
  const acceptLift = useTransform(x, [20, 110], [1, 1.08]);
  const rejectLift = useTransform(x, [-110, -20], [1.08, 1]);

  useEffect(() => {
    setIsTrueAnswer(claimIsTrue(cards[index] ?? FLASHCARDS[0]));
    setTyping(true);
    setReported(false);
    setArmed(false);
    setPrompt(judgePrompt(voiceCtx));
    const t = setTimeout(() => setTyping(false), 450);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useEffect(() => {
    if (cards.length > 0 && index === cards.length && !reducedMotion) fireConfetti();
  }, [index, cards.length, reducedMotion]);

  // Keep the resumable snapshot current while the session is live; drop it the moment the
  // deck is finished so a later visit to Réviser starts a genuinely new session.
  useEffect(() => {
    if (cards.length === 0) return;
    if (index >= cards.length) {
      writeSnapshot(null);
      return;
    }
    writeSnapshot({
      cardIds: cards.map((c) => c.id),
      index,
      combo,
      maxCombo,
      xpEarned,
      reviewed,
      wrongCount,
      missedDeclics,
      jokerCharge,
      at: Date.now(),
    });
  }, [cards, index, combo, maxCombo, xpEarned, reviewed, wrongCount, missedDeclics, jokerCharge]);

  // Reports this session's best streak to the store's lifetime record the moment the deck
  // finishes — maxCombo itself is local, per-session state (reset on every restart), so the
  // Aura screen's "Combo Max" stat needs this one write to have anything real to show.
  useEffect(() => {
    if (cards.length > 0 && index === cards.length) updateBestCombo(maxCombo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, cards.length]);

  useEffect(() => {
    stopSpeaking();
    setSpeaking(false);
  }, [index]);

  useEffect(() => stopSpeaking, []);

  useEffect(() => {
    if (!tutorialDismissed) return;
    try {
      localStorage.setItem(TUTORIAL_SEEN_KEY, "1");
    } catch {
      // ignore quota/availability errors, same defensive pattern as lib/persist.ts
    }
  }, [tutorialDismissed]);

  // This is a web app, not only a mobile wrapper — a player at a laptop reaches for arrow keys
  // by reflex, and the touch-only swipe/tap surface has no equivalent for them. Mirrors the
  // swipe semantics: ← Intox / → Carré / ↑ arme le joker before a verdict, any of the three
  // (plus Enter/Espace) advances after one, matching "any direction moves on" once judged.
  // MUST be declared before the two early returns below (empty deck / session complete) — every
  // hook in a component has to run on every render regardless of which branch returns, and
  // `index` genuinely reaches `cards.length` within a single mounted instance's lifetime (a
  // session finishing), so this isn't just a lint nitpick: an earlier version had this effect
  // AFTER those returns, and finishing a session called one fewer hook than every render before
  // it — React's "Rendered fewer hooks than expected" crash, straight to a blank white screen.
  // `judge`/`toggleArm`/`skipToNext` are defined further down (they close over `card`, which
  // only exists past both early returns) — fine for the closure itself (effects only run after
  // the full render, by which point those consts are assigned, in the branch that reaches
  // them), but onKeyDown guards on `cards`/`index` BEFORE ever touching them, so the early-return
  // renders — where those consts were never assigned at all — never try to read them either.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (cards.length === 0 || index >= cards.length) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (judged) {
        if (
          e.key === "ArrowLeft" ||
          e.key === "ArrowRight" ||
          e.key === "ArrowUp" ||
          e.key === "Enter" ||
          e.key === " "
        ) {
          e.preventDefault();
          skipToNext();
        }
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        judge("reject");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        judge("accept");
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        toggleArm();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const handleListen = (text: string) => {
    sfx.tap(soundOn);
    setSpeaking(true);
    speak(text, () => setSpeaking(false));
  };

  if (cards.length === 0) {
    // Genuinely rare (needs FLASHCARDS itself to be empty) but was a single unstyled grey line
    // with no way back — anyone who did land on it would have read it as a bug, not a designed
    // state, and had no path except the browser's own back button.
    return (
      <div className="rev-empty">
        <BraiseMascot size={72} mood="hesitant" />
        <p className="rev-empty-title">Rien à réviser pour l'instant</p>
        <p className="rev-empty-sub">
          Termine quelques cours et reviens — je te prépare un nouveau lot de cartes.
        </p>
        <button type="button" className="rev-empty-btn" onClick={() => setTab("home")}>
          Retour à l'accueil
        </button>
      </div>
    );
  }

  if (index >= cards.length) {
    return (
      <BraiseRecap
        reviewed={reviewed}
        wrongCount={wrongCount}
        maxCombo={maxCombo}
        xpEarned={xpEarned}
        theme={theme}
        declicToRevisit={theme ? null : declicToRevisit(missedDeclics)}
        onReviewDeclic={(d) => {
          sfx.tap(soundOn);
          writeSnapshot(null);
          openLesson(d.subjectId, d.chapterId, "revisions", d.declicId);
        }}
        onReviewNotion={
          theme
            ? () => {
                sfx.tap(soundOn);
                writeSnapshot(null);
                openLesson(theme.subjectId, theme.chapterId, "revisions");
              }
            : undefined
        }
        onRestart={onRestartSession}
        onGoHome={() => setTab("home")}
      />
    );
  }

  const card = cards[index];
  const subject = SUBJECTS.find((s) => s.id === card.subject);
  const shownAnswer = isTrueAnswer ? card.a : card.wrongA;
  // What INTOX/CARRÉ actually pay for this exact card, shown on the buttons themselves before
  // the student answers — never a static number that could promise more than judge() below
  // actually grants once it checks this same card's own mastery.
  // Drives the "Connue" chip on the question card: only a card actually mastered, not one that
  // merely pays half price because it was answered again before it was due.
  const currentReview = reviewOf(card);
  const currentCardMastered = (currentReview?.repetitions ?? 0) >= MASTERED_AT_REPETITIONS;
  const expectedReward = reviewReward(currentReview).xp;
  const rewardBadge = `+${armed ? expectedReward * 2 : expectedReward}`;

  const toggleArm = () => {
    if (judged || typing || !jokerReady) return;
    sfx.flip(soundOn);
    setTutorialDismissed(true);
    setShowJokerExplainer(false);
    setArmed((a) => !a);
  };

  const judge = (mode: Verdict) => {
    if (judged || typing) return;
    setTutorialDismissed(true);
    setShowJokerExplainer(false);
    const useSuper = armed && jokerReady;
    const acceptedAsTrue = mode === "accept";
    const correctJudgment = acceptedAsTrue === isTrueAnswer;
    setJudged(true);
    setJudgedMode(mode);
    setWasCorrect(correctJudgment);
    setArmed(false);
    if (correctJudgment) {
      sfx.correct(soundOn);
      const reward = reviewReward(currentReview);
      const base = reward.xp;
      // Doubling, not a flat top-up: reviewCard() below already grants this exact base amount
      // for a 'sure' review (same mastered/learning check, same constants), so adding it again
      // here as a bonus makes the total exactly 2x — never a separately-tuned number that could
      // drift out of sync with what reviewCard actually grants.
      const bonus = useSuper ? base : 0;
      if (bonus > 0) addXp(bonus);
      const total = base + bonus;
      setXpEarned((v) => v + total);
      setFeedback({
        tag: verdictTag(voiceCtx, useSuper ? "super" : "carre"),
        text: card.course
          ? card.course.feedbackCorrect
          : revisionReaction(voiceCtx, { correct: true, wasLie: !isTrueAnswer, doubled: useSuper }),
        xp: total,
        reason: REWARD_REASON[reward.kind],
      });
      // Immediate, physical: a small burst fires from the side of the dock that was pressed
      // (INTOX left / CARRÉ right), the whole stack shivers, the result strip pops in.
      if (!reducedMotion) fireMicroConfetti(mode === "accept" ? 0.76 : 0.24, 0.9, useSuper);
      // Spending the joker empties its charge; otherwise a correct answer charges it.
      setJokerCharge((c) => (useSuper ? 0 : Math.min(JOKER_CHARGE_NEEDED, c + 1)));
      setCombo((c) => {
        const next = c + 1;
        setMaxCombo((m) => Math.max(m, next));
        // A landed Super Braise is the single biggest win the app has — it gets its own
        // sharper double-pulse haptic regardless of streak length, distinct from the single
        // buzz a hot combo gives on its own.
        if (useSuper && navigator.vibrate) navigator.vibrate([30, 40, 60]);
        else if (next >= 3 && navigator.vibrate) navigator.vibrate(40);
        // Layered on top of sfx.correct's own chime, not instead of it — the rest of the app
        // already has a distinct sound for exactly this moment (Home's own streak, a lesson's
        // streak) and Réviser's combo, its whole core mechanic, never called it. Same ≥3
        // threshold as the header pill's `.is-hot` — the sound and the visual agree on what
        // counts as "hot" instead of the streak being silent no matter how long it runs.
        if (next >= 3) sfx.streak(soundOn);
        return next;
      });
    } else {
      sfx.wrong(soundOn);
      setWrongCount((w) => w + 1);
      if (card.course) setMissedDeclics((m) => [...m, card.course!.declicId]);
      setFeedback(
        isTrueAnswer
          ? {
              tag: verdictTag(voiceCtx, "aie"),
              text: card.course
                ? card.course.feedbackIncorrect
                : revisionReaction(voiceCtx, { correct: false, wasLie: false, doubled: false }),
              xp: 0,
            }
          : {
              tag: verdictTag(voiceCtx, "grille"),
              text: card.course
                ? card.course.feedbackIncorrect
                : revisionReaction(voiceCtx, { correct: false, wasLie: true, doubled: false }),
              xp: 0,
            },
      );
      setCombo(0);
      setJokerCharge(0);
    }
    onReview(card, correctJudgment ? "sure" : "not-sure");
    // No auto-advance, on purpose. The dock is pinned in one place, so a timer that swapped
    // "Suivant" for INTOX/CARRÉ under a thumb already reaching for it would turn that tap
    // into a verdict on the next card. The student always moves on themselves: "Suivant",
    // a tap on the card, or a swipe in any direction — the way Duolingo's CONTINUE works.
  };

  // "Je sais plus": an honest answer, not a wrong one. The card is saved as "not sure" (it comes back
  // tomorrow, with the revenge bonus), the streak and the joker are left alone, and the answer is right
  // there with "Revoir la notion" under it. The soft cue, never the buzz of a verdict.
  const dontKnow = () => {
    if (judged || typing) return;
    setTutorialDismissed(true);
    setShowJokerExplainer(false);
    setJudged(true);
    setJudgedMode(null);
    setWasCorrect(false);
    setWasUnsure(true);
    setArmed(false);
    setWrongCount((w) => w + 1);
    if (card.course) setMissedDeclics((m) => [...m, card.course!.declicId]);
    sfx.soft(soundOn);
    setFeedback({
      tag: "Pas grave",
      text: "Voilà ce qu’il fallait retrouver. On le rallume ensemble.",
      xp: 0,
    });
    onReview(card, "not-sure");
  };

  // Single entry point for leaving the current card — tap, "Suivant", and a post-verdict
  // swipe all land here.
  const advance = (dir: FlyDir) => {
    setFlyDir(dir);
    setFlying(true);
  };

  const onAdvanceComplete = () => {
    if (!flying) return;
    x.set(0);
    y.set(0);
    setFlying(false);
    setJudged(false);
    setWasUnsure(false);
    setJudgedMode(null);
    setFeedback(null);
    setIndex((i) => i + 1);
    setReviewed((r) => r + 1);
  };

  const skipToNext = () => {
    if (!judged || flying) return;
    advance("right");
  };

  // "Revoir la notion": drops the student back into the chapter's real lesson (Déclic if it has
  // one, Vocal Animé otherwise) — not a link to a syllabus.
  const reviewNotion = () => {
    sfx.tap(soundOn);
    // This card is done — the snapshot points at the NEXT one, so coming back from the lesson
    // lands on a fresh card with everything else (streak, joker, totals) exactly as left.
    writeSnapshot({
      cardIds: cards.map((c) => c.id),
      index: index + 1,
      combo,
      maxCombo,
      xpEarned,
      reviewed: reviewed + 1,
      wrongCount,
      missedDeclics,
      jokerCharge,
      at: Date.now(),
    });
    openLesson(card.subject, card.chapterId, "revisions");
  };

  const progressPct = ((index + (judged ? 1 : 0.5)) / cards.length) * 100;
  // Held off until typing finishes so the hint doesn't compete with the answer bubble's own
  // entrance, and dropped the instant the first card is judged or flying away, whichever
  // comes first.
  const showTutorial = index === 0 && !typing && !judged && !flying && !tutorialDismissed;

  return (
    <>
      <div className="flash-stack">
        {/* The subject-coloured scene, decoupled from the card that remounts on every
            `card.id` — without this, the whole stage hard-cuts colour the instant a new card
            pops in. AnimatePresence with the default (overlapping) mode is the point: the
            outgoing colour fades out while the incoming one fades in, so a Maths→SVT change
            dissolves instead of jump-cutting. Sits behind .flashcard by DOM order (both are
            inset:0 with no z-index of their own; .rev-top-row/.rev-dock's explicit z-index
            already keeps the chrome above both). */}
        <div className="flash-stage" aria-hidden="true">
          <AnimatePresence>
            <motion.div
              key={subject?.id ?? "default"}
              className="flash-stage-layer"
              style={
                { "--subject-color": subject?.color || "var(--neo-blue)" } as React.CSSProperties
              }
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
            />
          </AnimatePresence>
          <div className="flash-stage-dots" />
        </div>
        {/* Header: count · progress · combo (slot always reserved so the bar never jumps
            when a streak starts or breaks) · report · quit. Report lives up here now, styled
            as a sibling of the quit button, off the card's reading area. */}
        <div className="rev-top-row">
          {/* The length of the session is told by the bar; the number would turn it into a list of
              things left to do. Still read out loud. */}
          <span className="sr-only">
            Carte {index + 1} sur {cards.length}
          </span>
          <div className="rev-progress-track">
            {/* Persistent element (no remount key) — a spring needs a previous value to
                interpolate from, and a fresh mount would just snap to the new width instead of
                filling. The win-flash ring below only needs the class to go absent → present,
                which restarts its CSS animation on its own, no remount required either. */}
            <div className={`rev-progress-bar ${judged && wasCorrect ? "is-win-flash" : ""}`}>
              <motion.span
                initial={false}
                animate={{ width: `${progressPct}%` }}
                transition={{ type: "spring", stiffness: 300, damping: 26 }}
              />
            </div>
          </div>
          <span className="rev-combo-slot" aria-live="polite">
            {combo >= 1 && (
              <span
                key={combo}
                className={`rev-combo rev-combo-shake ${combo >= 3 ? "is-hot" : ""}`}
              >
                🔥 ×{combo}
              </span>
            )}
          </span>
          <div className="relative">
            <AnimatePresence>
              {showReportTip && (
                <motion.div
                  className="report-tip"
                  role="status"
                  initial={{ opacity: 0, y: -6, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.95 }}
                  transition={{ type: "spring", stiffness: 480, damping: 30 }}
                >
                  Merci, on regarde ça !
                </motion.div>
              )}
            </AnimatePresence>
            <button
              className={`rev-icon-btn ${reported ? "is-reported" : ""}`}
              onClick={() => {
                if (reported) return;
                sfx.tap(soundOn);
                setReported(true);
                setShowReportTip(true);
                reportCard(card.id, card.q);
              }}
              aria-label={reported ? "Signalé, merci" : "Signaler un problème sur cette carte"}
            >
              {reported ? (
                <Check size={15} strokeWidth={3} />
              ) : (
                <Flag size={15} strokeWidth={2.5} />
              )}
            </button>
          </div>
          <button
            className="rev-icon-btn"
            onClick={() => {
              sfx.tap(soundOn);
              writeSnapshot(null);
              setTab("home");
            }}
            aria-label="Quitter la série"
          >
            <X size={16} strokeWidth={3} />
          </button>
        </div>
        <SwipeCard
          key={card.id}
          x={x}
          y={y}
          judged={judged}
          judgedMode={judgedMode}
          typing={typing}
          flying={flying}
          flyDir={flyDir}
          onDragJudge={judge}
          onDragArm={toggleArm}
          onDragNext={(dir) => advance(dir)}
          onFlyComplete={onAdvanceComplete}
          onDragStart={() => setTutorialDismissed(true)}
          onTap={judged ? skipToNext : undefined}
        >
          <div
            className="fc-scroll"
            onClick={judged ? (event) => event.stopPropagation() : undefined}
          >
            {/* A giant watermark of the subject's own emoji, faint behind the cards — fills
                the vertical space between header and dock with texture instead of empty
                colour, without competing with the cards sitting on top of it (z-index below
                CardStack, which stakes its own stacking context). */}
            <span className="fc-watermark" aria-hidden="true">
              {subject?.emoji ?? "📚"}
            </span>
            {/* The centre of the screen: question, claim, then the result strip once judged —
                one column, centred both ways, `layout` so the stack re-flows smoothly as the
                correction unfolds and the result strip slots in. On a win it shivers once. */}
            <motion.div
              className="relative flex w-full flex-1 flex-col"
              layout
              animate={{ x: 0 }}
              transition={{ duration: 0.42, ease: "easeOut" }}
            >
              <CardStack>
                <QuestionCard
                  question={card.q}
                  emoji={subject?.emoji ?? "📚"}
                  color={subject?.color ?? "var(--sun)"}
                  subjectLabel={SUBJECT_SHORT_NAMES[card.subject] ?? subject?.name ?? ""}
                  topic={card.topic}
                  alreadyMastered={currentCardMastered}
                  blind={!!theme}
                />
                <AnimatePresence mode="wait" initial={false}>
                  <AnswerCard
                    key={typing ? "typing" : "claim"}
                    typing={typing}
                    claim={shownAnswer}
                    truth={card.a}
                    wasLie={!isTrueAnswer}
                    judged={judged}
                    verdict={judged ? (wasCorrect ? "win" : wasUnsure ? "unsure" : "miss") : null}
                    prompt={prompt}
                    subjectColor={subject?.color ?? "var(--sun)"}
                    tutorial={showTutorial}
                    result={
                      judged && feedback
                        ? {
                            verdict: wasCorrect ? "win" : wasUnsure ? "unsure" : "miss",
                            tag: feedback.tag,
                            text: feedback.text,
                            xp: feedback.xp,
                            reason: feedback.reason,
                            speaking,
                            onListen: () => handleListen(card.a),
                          }
                        : undefined
                    }
                  />
                </AnimatePresence>
              </CardStack>
            </motion.div>
          </div>
        </SwipeCard>

        {/* The dock is a sibling of the card, not a child: it's pinned to the bottom of the
            screen (safe-area aware) and never moves — not with the card's drag, not with the
            card flying off, not with how long the text above it is. The thumb learns one
            position. It swaps between two states in place: verdicts before, "Revoir la
            notion" + "Suivant" after. */}
        <div className="rev-dock">
          <AnimatePresence mode="wait" initial={false}>
            {!judged ? (
              <motion.div
                key="verdict"
                className="rev-dock-inner"
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.14, ease: "easeIn" }}
              >
                <div className="rev-actions">
                  <motion.div className="flex-1" style={{ scale: rejectLift }}>
                    <BevelButton
                      className="w-full"
                      base="bg-[var(--coral-2)]"
                      face="bg-[var(--coral)] text-black"
                      onClick={() => judge("reject")}
                      label="Intox — c'est faux"
                      badge={rewardBadge}
                    >
                      <X size={20} strokeWidth={3.2} />
                      <span>Intox</span>
                    </BevelButton>
                  </motion.div>
                  {theme && (
                    <div className="relative flex-shrink-0">
                      <BevelButton
                        className="w-[92px]"
                        base="bg-black/30"
                        face="bg-[var(--rev-paper)] text-black border-dashed"
                        onClick={dontKnow}
                        label="Je sais plus"
                        compact
                      >
                        <span className="rev-idk">Je sais plus</span>
                      </BevelButton>
                    </div>
                  )}
                  {!theme && (
                    <div className="relative flex-shrink-0">
                      {/* `jokerJustCharged`, not `jokerReady` — see where it's computed: the
                          charge completes in the same commit that swaps the dock away, so this
                          button (and this ring) don't exist yet at that instant. This flag
                          survives to the next time they do. */}
                      {jokerJustCharged && (
                        <span key="joker-burst" className="joker-burst-ring" aria-hidden="true" />
                      )}
                      <AnimatePresence>
                        {showJokerExplainer && (
                          <motion.div
                            className="joker-tip"
                            role="status"
                            initial={{ opacity: 0, y: 6, scale: 0.92 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 4, scale: 0.95 }}
                            transition={{ type: "spring", stiffness: 480, damping: 30 }}
                          >
                            Il est prêt ! ×2 sur ta prochaine bonne réponse.
                          </motion.div>
                        )}
                      </AnimatePresence>
                      <BevelButton
                        className="w-[62px]"
                        round
                        base={
                          armed ? "bg-black" : jokerReady ? "bg-[var(--sun-ink)]" : "bg-black/30"
                        }
                        face={
                          armed
                            ? "bg-black text-[var(--sun)]"
                            : jokerReady
                              ? "bg-gradient-to-b from-[#FFE066] to-[#FDC800] text-black"
                              : "bg-[var(--rev-paper)] text-black/40 border-dashed"
                        }
                        onClick={toggleArm}
                        pressed={armed}
                        label={
                          jokerReady
                            ? armed
                              ? "Joker armé : ×2 sur ta prochaine réponse"
                              : "Joker — double les points de ta prochaine réponse"
                            : `Joker — se charge avec ${JOKER_CHARGE_NEEDED} bonnes réponses d'affilée`
                        }
                        badge={jokerReady ? "×2" : `${jokerCharge}/${JOKER_CHARGE_NEEDED}`}
                        badgeTone={jokerReady ? "hot" : "muted"}
                      >
                        <Zap size={22} strokeWidth={2.6} />
                      </BevelButton>
                    </div>
                  )}
                  <motion.div className="flex-1" style={{ scale: acceptLift }}>
                    <BevelButton
                      className="w-full"
                      base="bg-[var(--mint-text)]"
                      face="bg-[var(--mint)] text-black"
                      onClick={() => judge("accept")}
                      label="Carré — c'est vrai"
                      badge={rewardBadge}
                    >
                      <Check size={20} strokeWidth={3.2} />
                      <span>Carré</span>
                    </BevelButton>
                  </motion.div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="next"
                className="rev-dock-inner"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, delay: 0.2 }}
              >
                <div className="rev-actions">
                  <BevelButton
                    className="flex-[1.15]"
                    base="bg-black/60"
                    face="bg-[var(--rev-paper)] text-black"
                    onClick={reviewNotion}
                    label="Revoir la notion"
                    compact
                  >
                    <BookOpen size={17} strokeWidth={2.6} />
                    <span>Revoir la notion</span>
                  </BevelButton>
                  {/* A one-shot invite pulse, not a loop — the eye is still on the verdict up
                      in the card when this dock mounts; this is what pulls it back down to
                      the next action instead of leaving the player to notice the dock swapped
                      on their own. Fresh on every card (this whole block remounts per verdict
                      via the AnimatePresence key="next" above), so it fires exactly once each
                      time it's genuinely new, never on an idle re-render. */}
                  <motion.div
                    className="flex-1"
                    initial={{ scale: 1 }}
                    animate={{ scale: [1, 1.045, 1] }}
                    transition={{ duration: 0.5, delay: 0.55, ease: "easeOut" }}
                  >
                    <BevelButton
                      className="w-full"
                      base="bg-sapie-orange-ink"
                      face="bg-[var(--orange-fill)] text-[var(--on-orange)]"
                      onClick={skipToNext}
                      label="Carte suivante"
                    >
                      <span>Suivant</span>
                      <ArrowRight size={20} strokeWidth={3.2} />
                    </BevelButton>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
