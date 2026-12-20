// The course service's data model. Everything a Déclic needs — its cards, every feedback, the
// assessment rule, the curriculum it covers, its review deck — is DATA described by these types, and
// the engine, the validator and the UI only ever read them. Adding the next Déclic means adding a
// JSON file under src/content/courses/, not touching code.
//
//   Chapter            one chapter of the official programme (a Seconde maths chapter, say)
//     ├─ source + mappings      the Bulletin officiel it answers, as traceable internal ids
//     ├─ misconceptions         the wrong mental models this chapter watches for
//     ├─ Declic                 one micro-lesson: an ordered list of Cards
//     │    ├─ Card              choice | reveal | multi-step-choice | declic-summary (| future kinds)
//     │    │    └─ Choice       label, expected/score, feedback, misconceptionId, visual, action
//     │    ├─ assessment        how the validation card turns into "understood" or not
//     │    └─ mastery           how deferred recalls turn "understood" into "mastered"
//     └─ ReviewDeck             Carré / Intox cards, ready for spaced repetition
//
// Not to be confused with the older .txt Déclics (src/lib/declic.ts), which are linear scripts with
// no ids, no assessment and no progress model. They keep working until their chapters are migrated
// to this format; see src/content/courses/README.md.
import type { ToneVariants } from "@/lib/tone";
import type { CardReview } from "@/types";

/** A piece of Braise's text. A bare string is the one voice for both tones; the object form lets a
 *  line carry a Savage version later (`@savage` in the older format) without changing the model. */
export type Text = string | { text: string; variants?: ToneVariants };

// ---------------------------------------------------------------------------------------------
// Curriculum
// ---------------------------------------------------------------------------------------------

export type CurriculumSource = {
  authority: string;
  programme: string;
  /** School year the programme applies from, e.g. "2026-2027". */
  applicationYear: string;
  bulletin: string;
  nor: string;
  /** Où le chapitre se lit dans le PDF officiel ("p. 3-4"). */
  page?: string;
  /** Le PDF archivé dans le dépôt, qui fait foi. */
  archive?: string;
  /** Le texte d'introduction de la section dans le programme : ce qu'il dit du cadre, de ce qui
   *  est nouveau et de ce qui est hors programme. Ce ne sont pas des exigences, mais ce sont des
   *  contraintes, et le générateur les reçoit avec l'extrait. */
  cadre?: string;
  /** Path through the programme, outermost first. */
  path: string[];
};

/** One requirement of the official programme, with the internal id that traces it. */
export type CurriculumMapping = {
  id: string;
  /** Un relevé lisible, écrit par l'auteur. Pratique pour s'y retrouver, **ce n'est pas la source** :
   *  rien ne garantit qu'il colle au texte officiel. C'est `extrait` qui fait foi. */
  requirement: string;
  /** Le code de l'exigence dans le texte officiel ("REE-C1", "ARI-K2"), pour retrouver d'où elle
   *  vient. Nos identifiants ne sont pas ceux du programme : plusieurs des nôtres peuvent sortir
   *  d'un seul item officiel. */
  codeOfficiel?: string;
  /** Quand plusieurs de nos exigences découpent un seul item officiel, une seule porte le texte et
   *  les autres pointent vers elle. On ne recopie pas quatre fois un texte qu'il faudrait alors
   *  corriger quatre fois. */
  extraitDe?: string;
  /** Un « approfondissement possible » : le programme dit qu'il n'est « en aucun cas obligatoire ».
   *  Il ne compte pas comme une exigence à couvrir, et le générateur ne le traite jamais comme
   *  telle. */
  facultatif?: boolean;
  /** Le texte officiel, copié mot pour mot depuis le PDF du Bulletin officiel par un humain.
   *  Rempli par `npm run extraits:creer` puis `extraits:importer`, jamais par un modèle — un modèle
   *  cite le programme de mémoire et se trompe de version. Un Déclic ne peut pas être validé tant
   *  que les exigences qu'il couvre n'ont pas le leur. */
  extrait?: string;
  /** "direct": the chapter's own content. "transversal": a skill used across chapters. */
  type: "direct" | "transversal";
};

/** How completely a Déclic answers a mapping. */
export type CoverageLevel = "full" | "introduced" | "introduced_and_practised";

export type DeclicCoverage = { mappingId: string; coverage: CoverageLevel };

export type Misconception = { id: string; label: string };

export type ChapterDef = {
  id: string;
  /** Id of the subject in src/data.ts this chapter hangs under ("maths"). */
  subjectId: string;
  level: "seconde" | "premiere" | "terminale";
  title: string;
  /** A line in Braise's voice that leads the chapter's card in the library ("24 parts, 5 potes : ça
   *  tombe pile ?"), the real title going small underneath. Optional; the title is used without it. */
  hook?: string;
  source: CurriculumSource;
  mappings: CurriculumMapping[];
  misconceptions: Misconception[];
  /** Déclic ids, in teaching order. */
  declicIds: string[];
};

// ---------------------------------------------------------------------------------------------
// Cards
// ---------------------------------------------------------------------------------------------

/** An illustration. It can sit on a card or on one choice. The union is where each new picture is
 *  added; every kind is drawn from the parameters below, so the next chapter's picture is data, not
 *  a new component. A picture cannot be read from its shape, so each one carries the sentence a
 *  screen reader says in its place. */
export type Visual = NestedBoxesVisual | NumberLineVisual | GroupsVisual | PlaneVisual;

/** What every picture carries. */
type VisualBase = {
  /** What a screen reader says in place of the picture. */
  ariaLabel: string;
  /** A short line under the picture that ties it to the notation ("24 = 6 × 4"). Plain text, with
   *  the same symbols as the course texts. */
  caption?: string;
};

/** Sets inside sets: what "ℕ ⊂ ℤ" looks like. */
export type NestedBoxesVisual = VisualBase & {
  kind: "nested-boxes";
  /** Top-level boxes, side by side; each may contain boxes. */
  boxes: BoxNode[];
};
export type BoxNode = { label: string; children?: BoxNode[] };

/** One stretch of a number line. `null` means the interval goes to infinity on that side, which is
 *  never "closed": `[a, +∞[`. Ends default to closed. */
export type IntervalSpan = {
  from: number | null;
  to: number | null;
  fromClosed?: boolean;
  toClosed?: boolean;
};

/** A graduated line with some points, some highlighted marks (multiples, say) and an optional bound. */
export type NumberLineVisual = VisualBase & {
  kind: "number-line";
  min: number;
  max: number;
  /** Distance between two ticks; 1 by default. */
  step?: number;
  /** Points to place, with an optional label above them. */
  points?: { value: number; label?: string }[];
  /** Ticks drawn as highlighted, e.g. the multiples of a number. */
  marks?: number[];
  /** A limit drawn as a vertical bar, e.g. "never go above". */
  bound?: number;
  /** A stretch of the line drawn as a band, with the ends an interval's notation asks for: a
   *  filled disc for a closed end ([ or ]), a hollow one for an open end (] or [). A `null` end is
   *  infinite and the band runs off that side of the track. This is what `[3 ; 7[`, `]–∞ ; 2]` and
   *  `|x − 5| ⩽ 2` look like, and the open/closed difference is the whole difficulty. */
  interval?: IntervalSpan;
  /** Draw a jump between each pair of consecutive marks, labelled with its length: what "multiples
   *  of 4" looks like as steps of 4. Needs at least two marks. */
  jumps?: boolean;
};

/** Un repère du plan.
 *
 *  C'est la figure que quatre chapitres du programme réclament et qu'aucune des trois autres ne
 *  sait faire : lire une fonction sur sa courbe, suivre ses variations, poser un vecteur, tracer
 *  une droite. Elle est volontairement étroite — ni grapheur, ni géométrie dynamique. Elle dessine
 *  ce qu'un élève doit lire sur une figure de cours, et rien de plus : des points, des traits
 *  droits, une courbe donnée par les points qu'elle traverse, et de quoi montrer une lecture.
 *
 *  La courbe est donnée par ses points, jamais par une formule : une formule obligerait le moteur
 *  à évaluer des maths, et c'est exactement ce qu'on refuse ailleurs — une figure doit être
 *  relisible par un humain avant d'être affichée. */
export type PlaneVisual = VisualBase & {
  kind: "plane";
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  /** Écart entre deux graduations ; 1 par défaut. */
  xStep?: number;
  yStep?: number;
  /** "equal" (par défaut) : un carreau est un carré, donc un vecteur garde sa direction et un
   *  angle droit en est un. "fit" : chaque axe s'étire pour remplir le cadre, ce qu'on veut d'une
   *  courbe dont les ordonnées n'ont pas la même unité que les abscisses. */
  scales?: "equal" | "fit";
  points?: PlanePoint[];
  /** Les traits droits : un segment, un vecteur (avec sa flèche) ou une droite entière. */
  segments?: PlaneSegment[];
  curves?: PlaneCurve[];
  /** Une portion de l'axe des abscisses soulignée : l'intervalle sur lequel on dit quelque chose
   *  (« croissante sur [−1, 2] »). */
  xBand?: { from: number; to: number; label?: string };
};

/** `read` trace les pointillés du point vers un axe, ou vers les deux : c'est le geste même de
 *  « lire f(2) sur la courbe ». */
export type PlanePoint = {
  x: number;
  y: number;
  label?: string;
  read?: "x" | "y" | "both";
  /** Un point à ne pas confondre avec les autres : l'erreur montrée de face. */
  muted?: boolean;
};

/** `kind` : "segment" s'arrête aux deux bouts, "vector" ajoute une flèche au bout, "line" prolonge
 *  des deux côtés jusqu'aux bords du repère. */
export type PlaneSegment = {
  from: { x: number; y: number };
  to: { x: number; y: number };
  kind?: "segment" | "vector" | "line";
  label?: string;
  dashed?: boolean;
};

/** Une courbe, donnée par les points qu'elle traverse, dans l'ordre des abscisses. */
export type PlaneCurve = {
  points: { x: number; y: number }[];
  label?: string;
};

/** `total` items, either cut into groups of `groupSize` (the complete groups, then what is left
 *  over; with a size of 2 it is pairs and the one without a partner), or shared among `shareAmong`
 *  recipients (each gets the same number, then what is left over). Exactly one of the two. */
export type GroupsVisual = VisualBase & {
  kind: "groups";
  total: number;
  /** Cut into groups of this size. */
  groupSize?: number;
  /** Share among this many recipients. */
  shareAmong?: number;
  /** What each item looks like (an emoji, a letter); a dot by default. */
  item?: string;
  /** When shared, who gets each group (an emoji drawn above it). */
  recipient?: string;
  /** A tag on what is left over ("reste"). */
  restLabel?: string;
};

export type Choice = {
  id: string;
  label: string;
  /** Machine-readable value, when the label is not it. */
  value?: string | number;
  /** The expected answer. A card has exactly one, even when it does not announce it. */
  correct?: boolean;
  /** Points toward an assessment when it is not simply 0 or 1. */
  score?: number;
  /** Shown right after the tap, specific to this choice. Never a bare "Faux". */
  feedback: Text;
  /** The wrong mental model this answer points at, so reviews can adapt later. */
  misconceptionId?: string;
  visual?: Visual;
};

/** Where a card sits in the teach-then-hand-over rhythm of a Déclic: Braise shows, you do it
 *  together, you do it alone, or a trap to avoid. It only changes the label at the top of the
 *  card; the card plays the same. Without one, the label comes from the kind of card. */
export type Beat = "show" | "together" | "you" | "trap";

/** When a card's picture appears. "after-answer" keeps it hidden until the student has answered,
 *  for a picture that would give the answer away. */
export type VisualTiming = "before" | "after-answer";

type CardBase = {
  id: string;
  order: number;
  /** What this card is for, in teacher's words. Never shown to the student. */
  objective?: string;
  /** The rhythm label shown at the top of the card (see Beat). */
  beat?: Beat;
  /** A picture shown with the card's text (a choice may carry its own, see Choice.visual). */
  visual?: Visual;
  /** When the card's picture appears; "before" by default. */
  visualTiming?: VisualTiming;
  metadata?: Record<string, unknown>;
};

/** Another version of a question: other numbers and another situation, the same objective. The
 *  card's own `text` and `choices` are the first version (id "v1"); `variants` are the others. */
export type ChoiceVariant = {
  id: string;
  text: Text;
  choices: Choice[];
  visual?: Visual;
  visualTiming?: VisualTiming;
};

export type ChoiceCard = CardBase & {
  type: "choice";
  text: Text;
  choices: Choice[];
  /** Other versions of this question, played on a replay so a second pass is not the same
   *  questions. Each is complete: its own text, choices and feedbacks. */
  variants?: ChoiceVariant[];
  /** Label of the button that continues after the feedback. */
  continueLabel?: string;
  /** When false, no choice is marked as a miss: a hook question whose every answer is a way in. */
  gradeChoices?: boolean;
};

export type RevealCard = CardBase & {
  type: "reveal";
  text: Text;
  /** Label of the button that continues; "Continuer" when absent. */
  continueLabel?: string;
};

export type Step = {
  id: string;
  /** What the step shows big ("23", "–9", "2,7"). Optional when the step has a `question`. */
  subject?: string;
  /** The step's own question, shown in Braise's bubble in place of the card's text (which then
   *  becomes a small caption). A step has a `subject`, a `question`, or both. */
  question?: Text;
  options: Choice[];
  /** Whether getting it right actually separates the notions being taught (e.g. ℕ from ℤ). */
  discriminating?: boolean;
  /** The review-deck concept this step tests, to pick follow-up cards for a missed one. */
  conceptId?: string;
  /** A picture shown with the step's subject. */
  visual?: Visual;
  /** The cards to go back to when this step is missed, before trying the validation again. */
  remediation?: Remediation;
};

/** Another full set of steps for the validation: same objectives, same number of steps, other data.
 *  The step at a given position tests the same objective in every version, so a variant step that
 *  gives no `conceptId` or `remediation` takes those of the base step at its position. It must mark
 *  its own `discriminating` step, since each version is graded by the same rule. */
export type StepsVariant = {
  id: string;
  text?: Text;
  steps: Step[];
};

export type MultiStepCard = CardBase & {
  type: "multi-step-choice";
  text: Text;
  steps: Step[];
  /** "each": the feedback shows after every step. "after-all": all the answers are collected first,
   *  then the corrections are shown together, so one correction cannot give the next answer away.
   *  The validation card should use "after-all". */
  feedbackTiming?: "each" | "after-all";
  /** Other sets of steps, played on a retry or a replay. The card's own steps are "v1". */
  variants?: StepsVariant[];
};

export type SummaryAction = {
  id: string;
  label: string;
  /** "complete" ends the Déclic. "menu" opens the list of points to go back to. */
  kind: "complete" | "menu";
};

/** Replay a stretch of earlier cards, then come back to where the student was. */
export type Remediation = { type: "replay"; fromCardId: string; toCardId: string };

export type SummaryMenuItem = {
  id: string;
  label: string;
  /** Absent until a remediation is authored for this point. */
  remediation?: Remediation;
};

export type SummaryCard = CardBase & {
  type: "declic-summary";
  text: Text;
  actions: SummaryAction[];
  menu: SummaryMenuItem[];
};

export type CardDef = ChoiceCard | RevealCard | MultiStepCard | SummaryCard;
export type CardType = CardDef["type"];

// ---------------------------------------------------------------------------------------------
// Assessment and mastery
// ---------------------------------------------------------------------------------------------

export type AssessmentDef = {
  /** The multi-step card that is the validation. */
  cardId: string;
  /** Understood needs at least this score... */
  understoodMinScore: number;
  /** ...AND, when true, at least one `discriminating` step right, so the score cannot come from the
   *  steps that do not separate the notions being taught. */
  requireDiscriminatingStep: boolean;
  understoodMessage: string;
  needsReinforcementMessage: string;
  /** How many quick review situations are offered after a reinforcement outcome. */
  followUpCount: number;
};

export type MasteryDef = {
  /** Consecutive correct recalls, each given after its card came due, that a card needs. */
  requiredDeferredSuccesses: number;
  /** Share of the deck's cards that must reach that, between 0 and 1. */
  requiredCardRatio: number;
};

/** Où en est la relecture humaine d'un Déclic. Passer le validateur veut dire « la structure tient »,
 *  pas « quelqu'un dont c'est le métier l'a lu » : ce sont deux choses, et seule la seconde autorise
 *  un élève à le voir. Aucun script ne met jamais `etat` à "valide" — le validateur refuse un
 *  "valide" sans nom ni date écrits à la main. */
export type ReviewStatus = {
  etat: "non_relu" | "en_relecture" | "valide";
  /** Qui a relu, écrit à la main. */
  valide_par: string | null;
  /** Le jour de la relecture, AAAA-MM-JJ. */
  date_validation: string | null;
  /** Ce dont l'auteur n'est pas sûr et qu'un humain doit trancher. */
  a_verifier?: string[];
};

export type DeclicDef = {
  id: string;
  chapterId: string;
  order: number;
  title: string;
  version: string;
  targetDurationSec: [number, number];
  difficulty: { level: number; label: string };
  objective: string;
  prerequisites: string[];
  /** What the student must be able to do at the end, one item each. */
  detailedObjectives: string[];
  coverage: DeclicCoverage[];
  misconceptionIds: string[];
  cards: CardDef[];
  assessment: AssessmentDef;
  mastery: MasteryDef;
  deckId: string;
  /** Un nom court de la notion, deux ou trois mots, tel qu'il peut servir de réponse à choisir
   *  (« Les intervalles »). Le titre ne convient pas : c'est une accroche, pas une étiquette. */
  notion?: string;
  statut: ReviewStatus;
};

// ---------------------------------------------------------------------------------------------
// Review deck
// ---------------------------------------------------------------------------------------------

export type ReviewAnswer = "carre" | "intox";

export type ReviewCardDef = {
  id: string;
  order: number;
  /** The claim shown on the card. */
  statement: string;
  answer: ReviewAnswer;
  /** What this card tests; also what the assessment's steps point at. */
  concept: string;
  difficulty: 1 | 2 | 3;
  tags: string[];
  feedback: { correct: string; incorrect: string };
  /** For an Intox card, the true version of the claim. */
  correction?: string;
  misconceptionId?: string;
};

export type ReviewDeckDef = {
  id: string;
  declicId: string;
  chapterId: string;
  title: string;
  cards: ReviewCardDef[];
};

// ---------------------------------------------------------------------------------------------
// Progress (local to the device)
// ---------------------------------------------------------------------------------------------

/** Three independent questions, so a Déclic can be finished AND need reinforcement. */
export type CompletionStatus = "not_started" | "in_progress" | "completed";
export type UnderstandingStatus = "unknown" | "understood" | "needs_reinforcement";
/** Only the review deck can set this: it cannot be earned straight after the lesson. */
export type MasteryStatus = "not_mastered" | "mastered";

export type CardAnswer =
  | { kind: "choice"; choiceId: string; variantId?: string }
  | { kind: "steps"; stepAnswers: Record<string, string>; variantId?: string }
  | { kind: "summary"; actionId: string };

export type AssessmentResult = {
  score: number;
  max: number;
  /** Step id → whether it was right. */
  stepResults: Record<string, boolean>;
  discriminatingPassed: boolean;
  status: Exclude<UnderstandingStatus, "unknown">;
  at: number;
};

/** One go at the validation. A go on a version of the validation the student has not seen before is
 *  evidence of understanding; a recycled one is practice and changes no status. */
export type AssessmentAttempt = AssessmentResult & {
  variantId: string;
  kind: "evidence" | "practice";
};

export type DeclicProgress = {
  declicId: string;
  contentVersion: string;
  completionStatus: CompletionStatus;
  understandingStatus: UnderstandingStatus;
  masteryStatus: MasteryStatus;
  /** The card the student is on, so closing the app and coming back resumes there. */
  currentCardId: string | null;
  /** Card id → what was answered. Only first-attempt answers; replays are not recorded. */
  answers: Record<string, CardAnswer>;
  /** The latest go that counted as evidence; it is what understanding follows. */
  assessment?: AssessmentResult;
  /** Every go at the validation, in order, so a retry is recorded apart from the first. */
  attempts?: AssessmentAttempt[];
  /** How many times the Déclic has been started over after being finished; picks the version of a
   *  question to play, so a replay brings other questions. 0 the first time. */
  runIndex?: number;
  /** Which go at the validation the student is on (an index into `attempts`). */
  assessmentAttempt?: number;
  startedAt: number;
  completedAt?: number;
  updatedAt: number;
};

/** Everything the spaced-repetition scheduler needs about one review card. */
export type ReviewCardState = {
  cardId: string;
  declicId: string;
  chapterId: string;
  concept: string;
  timesPresented: number;
  successCount: number;
  errorCount: number;
  /** Correct recalls in a row, each after the card was due; any error resets it to 0. */
  consecutiveDeferredSuccesses: number;
  lastPresentedAt: number | null;
  lastResult: "correct" | "incorrect" | null;
  /** The SM-2 schedule, shared with the main Réviser: repetitions, interval in days, ease and
   *  next due date. Absent until the first time the card is shown. */
  review?: CardReview;
  /** A missed card waiting for its comeback: the next correct recall after it is a "revanche". */
  revengePending: boolean;
};

export type MisconceptionCount = { count: number; lastAt: number };

/** Une carte à réviser avec d'où elle vient. Une série de révision pouvait autrefois se décrire
 *  par un seul deck ; depuis qu'un chapitre se révise mélangé, chaque carte porte son origine. */
export type ReviewItem = { def: DeclicDef; deck: ReviewDeckDef; card: ReviewCardDef };

export type CourseProgress = {
  version: 1;
  declics: Record<string, DeclicProgress>;
  reviewCards: Record<string, ReviewCardState>;
  misconceptions: Record<string, MisconceptionCount>;
};
