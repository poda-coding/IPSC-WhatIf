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

/**
 * Changes to one Competitor's Stage Results. Editing is not available yet, so the only
 * Scenario is the empty one.
 */
export type Scenario = Readonly<Record<string, never>>;

export const emptyScenario: Scenario = Object.freeze({});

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
  /** In position order. */
  ranking: RankedCompetitor[];
}

/** The rankings recomputed from the Official Results with a Scenario applied. */
export interface ScenarioResults {
  divisions: DivisionRanking[];
}
