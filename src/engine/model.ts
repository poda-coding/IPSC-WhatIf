// The scoring engine's model, in the glossary's words (CONTEXT.md). Framework-free: no UI and
// no browser dependencies, so other result sources (e.g. PractiScore) can produce the same shape.

export type PowerFactor = 'Major' | 'Minor';
export type CompetitorClass = 'GM' | 'M' | 'A' | 'B' | 'C' | 'D';
export type Category = 'J' | 'L' | 'S' | 'SS' | 'GS' | 'LS';

/** A Division code as VERIFY prints it: P, S, O, C, R, OP, PO, PCO, PCI… */
export type DivisionCode = string;

export interface HitBreakdown {
  a: number;
  c: number;
  d: number;
  miss: number;
  noShoot: number;
  procedural: number;
}

/** A Competitor's raw outcome on one Stage. An unshot Stage is 0 points in 0.00 s. */
export interface StageResult {
  hitBreakdown: HitBreakdown;
  specialPenaltyPercent: number;
  /** Official Points, already reduced by any Special Penalty. */
  points: number;
  /** Seconds. */
  time: number;
}

export interface Stage {
  number: number;
  scoringHits: number;
  /** 5 × Scoring Hits. */
  value: number;
}

export interface Competitor {
  number: number;
  name: string;
  division: DivisionCode;
  class: CompetitorClass | null;
  powerFactor: PowerFactor;
  category: Category | null;
  /** One per Stage, in Stage order. */
  stageResults: StageResult[];
}

/** A Match's results as published, imported untouched. */
export interface OfficialResults {
  matchName: string;
  /** The "Printed … a HH:MM" line. */
  printed: string;
  stages: Stage[];
  competitors: Competitor[];
}

export interface Rejection {
  reason: 'not-verify' | 'unexpected-layout';
  detail: string;
}

export type ImportResult =
  { ok: true; officialResults: OfficialResults } | { ok: false; rejection: Rejection };

/** A Scenario's change to one Stage Result. */
export interface StageChange {
  /** Seconds: positive, two decimals. Points stay the official ones. */
  readonly time: number;
}

/**
 * Changes to exactly one Competitor's Stage Results. Every other Competitor keeps their
 * Official Stage Results, but their Stage Points are recomputed.
 */
export interface Scenario {
  /** The Competitor whose Stage Results change; null in the empty Scenario. */
  readonly competitorNumber: number | null;
  /** Keyed by Stage number. */
  readonly stageChanges: Readonly<Record<number, StageChange>>;
}

export const emptyScenario: Scenario = Object.freeze({
  competitorNumber: null,
  stageChanges: Object.freeze({}),
});

/** One Competitor's figures on one Stage, within their Division. */
export interface StageFigures {
  stage: number;
  /** 0 points in 0.00 s: the Competitor did not shoot the Stage. */
  unshot: boolean;
  points: number;
  time: number;
  /** 4 decimals. */
  hitFactor: number;
  /** 4 decimals (IPSC rule 9.4). */
  stagePoints: number;
  /** Hit Factor against the Stage's best in the Division; 2 decimals. */
  stagePercent: number;
  /** Has the best Hit Factor in the Division on this Stage (ties included). */
  stageWinner: boolean;
}

/** One Stage within a Division. */
export interface DivisionStage {
  stage: number;
  /**
   * The Scenario changed the best Hit Factor, so everyone's Stage Points on this Stage were
   * rescaled: the edited Competitor became the Stage winner, stopped being it, or won by a
   * different margin.
   */
  bestHitFactorChanged: boolean;
}

export interface RankedCompetitor {
  competitorNumber: number;
  /** Tied Competitors share a position, and the next one is skipped (1, 2, 2, 4). */
  position: number;
  tied: boolean;
  /** 4 decimals. */
  matchPoints: number;
  /** Against the Division winner; 2 decimals. */
  percent: number;
  /** One per Stage, in Stage order. */
  stages: StageFigures[];
}

export interface DivisionRanking {
  division: DivisionCode;
  /** One per Stage, in Stage order. */
  stages: DivisionStage[];
  /** In position order. */
  ranking: RankedCompetitor[];
}

/** The rankings recomputed from the Official Results with a Scenario applied. */
export interface ScenarioResults {
  divisions: DivisionRanking[];
}
