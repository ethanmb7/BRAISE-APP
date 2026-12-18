export type ViewId =
  | "onboarding"
  | "home"
  | "revisions"
  | "progres"
  | "subject"
  | "lesson"
  | "complete"
  | "share"
  | "profile"
  | "settings";

/** `progres` remains accepted for migration/back-navigation from pre-Matières installs. */
export type TabId = "home" | "revisions" | "profile" | "progres";

export type Level = {
  id: string;
  label: string;
  group: string;
};

export type Subject = {
  id: string;
  name: string;
  emoji: string;
  color: string;
  bg: string;
  chapters: Chapter[];
};

export type Chapter = {
  id: string;
  title: string;
  /** Fresh-install baseline only — real status comes from resolveChapters(). A chapter is never
   *  locked: "current" is only the suggested next one, every other unfinished chapter is "open". Mastery and the
   *  "à renforcer" signal are never stored on a chapter: they're derived from the student's real
   *  card-review history (see chapterMastery in lib/progress.ts), so they can't be hand-set to
   *  contradict what the student actually did. */
  status: "done" | "current" | "open";
  duration: number;
};

export type StorySlide = {
  emoji: string;
  text: string;
  bg: string;
  duration: number;
};

export type QuizQuestion = {
  type: "mcq" | "vf";
  q: string;
  options?: string[];
  answer: number;
  explain: string;
};

export type Flashcard = {
  id: string;
  q: string;
  a: string;
  wrongA: string;
  subject: string;
  topic: string;
  /** Chapter this card drills, so "Revoir la notion" can open the exact lesson. */
  chapterId: string;
  level: "easy" | "medium" | "hard";
  /** Set on a card that comes from a course Déclic rather than the older deck: where it is saved, what
   *  the student reads after answering, and what the claim's truth is (its own, not a random one). */
  course?: CourseCardRef;
};

/** Where a Réviser card taken from a course Déclic lives in the course service. */
export type CourseCardRef = {
  declicId: string;
  deckId: string;
  /** Whether the claim as the Déclic wrote it is true ("carre") or false ("intox"). */
  answer: "carre" | "intox";
  /** The Déclic's own words after a right and after a wrong answer: they explain, never just "faux". */
  feedbackCorrect: string;
  feedbackIncorrect: string;
};

export type Badge = {
  id: string;
  emoji: string;
  name: string;
  cond: string;
};

export type TextSize = "normal" | "large" | "xlarge";

export type Confidence = "not-sure" | "sure";

export type CardReview = {
  repetitions: number;
  interval: number;
  ease: number;
  nextReviewAt: number;
  lastConfidence: Confidence;
};

export type Personality = "chill" | "savage";

export type AgeGroup = "college" | "lycee";

export type UserProfile = {
  name: string;
  level: string;
  levelLabel: string;
  goal: string;
  subjects: string[];
  avatar: string;
  personality: Personality;
  /** Real timestamp set once, at the end of onboarding — undefined for any account that existed
   *  before this field did, since a guessed backdated value would be a fabricated one. */
  joinedAt?: number;
};

/** Outcome of the chapter that just opened the completion screen. It is intentionally transient:
 * it explains this celebration, while durable progress remains in `completedChapters`. */
export type ChapterCompletion = {
  chapterId: string;
  wasNewCompletion: boolean;
  xpGained: number;
};

export type AppState = {
  /** subject id -> when something important happens in it (see lib/world/soon.ts). Braise leans on that
   *  subject until the day has passed. Kept on the device. */
  soonBy: Record<string, number>;
  /** chapter id -> when its lesson was last opened. The chapters of the official programme keep their
   *  own `updatedAt` per Déclic (lib/course/types.ts); the older chapters had nothing at all, so the
   *  library could never say "Reprendre" about one of them (see legacyEntry in lib/catalog/catalog.ts).
   *  Kept on the device, like `soonBy`. */
  chapterOpenedAt: Record<string, number>;
  view: ViewId;
  tab: TabId;
  user: UserProfile;
  streak: number;
  xp: number;
  bestCombo: number;
  freezes: number;
  freezeArmed: boolean;
  /** True the moment a freeze has actually absorbed a missed day (see ensureSession in
   *  store.tsx) — never true just from arming one, and never reset back to false. The "Gel
   *  utilisé" badge reads this instead of live freeze state, which used to flip back to
   *  false the moment a freeze got disarmed or refunded, making an already-earned badge
   *  disappear and re-celebrate later. */
  everUsedFreeze: boolean;
  /** False only for a brand-new device until the onboarding flow is finished. */
  onboardingCompleted: boolean;
  dailyGoalMet: boolean;
  darkMode: boolean;
  dyslexiaMode: boolean;
  /** Root text size for the whole app (every font-size is in rem, so this scales all of it). */
  textSize: TextSize;
  soundOn: boolean;
  /** The phone's small buzz on taps and rewards. Its own switch, apart from the sound. */
  hapticsOn: boolean;
  currentSubjectId: string | null;
  currentChapterId: string | null;
  lastSubjectId: string | null;
  lastChapterId: string | null;
  completedChapters: string[];
  /** Where "back" from a lesson should land when it wasn't reached through a subject (e.g.
   *  "Revoir la notion" mid-session on Réviser). In-memory only, never persisted. */
  lessonReturnTo: ViewId | null;
  /** Le Déclic à ouvrir dès l'arrivée sur son chapitre, posé par « Revoir ça en Déclic » depuis
   *  Réviser. En mémoire seulement : consommé à l'ouverture, jamais restauré. */
  pendingDeclicId: string | null;
  /** In-memory handoff from LessonView to CompleteView; never restored after a reload. */
  lastCompletion: ChapterCompletion | null;
  cardReviews: Record<string, CardReview>;
  sessionDate: string;
  /** Real XP earned today (resets at the day boundary, same as everything else prefixed
   *  `session`) — the one number the daily goal is measured in, same unit the header/Aura/every
   *  other reward number already shows. Replaced separate sessionCardsReviewed/
   *  sessionChaptersDone counters that weighted a chapter as "worth 3 cards" for the goal while
   *  XP itself weighted it at 5x — two numbers for the same day's effort that didn't agree. */
  sessionXpEarned: number;
};
