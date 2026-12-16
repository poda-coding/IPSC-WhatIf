// Comstock scoring of Official Results with a Scenario applied, Division by Division.
// Figures are kept at full precision and rounded only when reported, as WinMSS does: Match
// Points are the sum of unrounded Stage Points (ADR 0003).
import type {
  Competitor,
  DivisionCode,
  DivisionRanking,
  OfficialResults,
  RankedCompetitor,
  Scenario,
  ScenarioResults,
  Stage,
  StageFigures,
} from './model';

export function computeScenarioResults(
  official: OfficialResults,
  scenario: Scenario,
): ScenarioResults {
  const officialDivisions = groupByDivision(official.competitors);
  const scenarioDivisions = groupByDivision(applyScenario(official, scenario).competitors);
  return {
    divisions: [...scenarioDivisions].map(([division, competitors]) =>
      rankDivision(
        division,
        competitors,
        official.stages,
        bestHitFactors(officialDivisions.get(division)!, official.stages),
      ),
    ),
  };
}

/**
 * The Official Results with the Scenario's Stage changes laid over its one Competitor.
 * An impossible Scenario is a bug in its caller, not a what-if: it throws a RangeError.
 */
function applyScenario(official: OfficialResults, scenario: Scenario): OfficialResults {
  if (scenario.competitorNumber === null) return official;
  if (!official.competitors.some(({ number }) => number === scenario.competitorNumber)) {
    throw new RangeError(`Scenario for unknown Competitor ${scenario.competitorNumber}`);
  }
  for (const [stage, { time }] of Object.entries(scenario.stageChanges)) {
    if (!official.stages.some(({ number }) => String(number) === stage)) {
      throw new RangeError(`Scenario changes unknown Stage ${stage}`);
    }
    if (!isTime(time)) throw new RangeError(`Scenario Time ${time} on Stage ${stage}`);
  }
  return {
    ...official,
    competitors: official.competitors.map((competitor) =>
      competitor.number === scenario.competitorNumber
        ? {
            ...competitor,
            stageResults: competitor.stageResults.map((result, stageIndex) => {
              const change = scenario.stageChanges[official.stages[stageIndex]!.number];
              return change ? { ...result, time: change.time } : result;
            }),
          }
        : competitor,
    ),
  };
}

/** A Time as IPSC records it: positive seconds with at most two decimals. */
function isTime(time: number): boolean {
  return Number.isFinite(time) && time > 0 && Math.abs(time * 100 - Math.round(time * 100)) < 1e-6;
}

function groupByDivision(competitors: Competitor[]): Map<DivisionCode, Competitor[]> {
  const divisions = new Map<DivisionCode, Competitor[]>();
  for (const competitor of competitors) {
    divisions.set(competitor.division, [...(divisions.get(competitor.division) ?? []), competitor]);
  }
  return divisions;
}

/** The best Hit Factor on each Stage among these Competitors, 0 if nobody scored. */
function bestHitFactors(competitors: Competitor[], stages: Stage[]): number[] {
  return stages.map((_, stageIndex) =>
    Math.max(0, ...competitors.map(({ stageResults }) => hitFactor(stageResults[stageIndex]!))),
  );
}

function rankDivision(
  division: DivisionCode,
  competitors: Competitor[],
  stages: Stage[],
  officialBestHitFactors: number[],
): DivisionRanking {
  const best = bestHitFactors(competitors, stages);

  const scored = competitors.map((competitor) => {
    const stageFigures = stages.map((stage, stageIndex) => {
      const result = competitor.stageResults[stageIndex]!;
      const own = hitFactor(result);
      const ofBest = best[stageIndex]! > 0 ? own / best[stageIndex]! : 0;
      return {
        stage,
        result,
        hitFactor: own,
        ofBest,
        stagePoints: ofBest * stage.value,
        stageWinner: best[stageIndex]! > 0 && own === best[stageIndex],
      };
    });
    const matchPoints = stageFigures.reduce((sum, { stagePoints }) => sum + stagePoints, 0);
    return { competitor, stageFigures, matchPoints, reportedMatchPoints: round(matchPoints, 4) };
  });

  scored.sort(
    (a, b) =>
      b.reportedMatchPoints - a.reportedMatchPoints || a.competitor.number - b.competitor.number,
  );
  const winnerMatchPoints = scored[0]?.matchPoints ?? 0;

  const ranking = scored.map(
    ({ competitor, stageFigures, matchPoints, reportedMatchPoints }): RankedCompetitor => {
      const sharing = scored.filter((other) => other.reportedMatchPoints === reportedMatchPoints);
      return {
        competitorNumber: competitor.number,
        position:
          scored.findIndex((other) => other.reportedMatchPoints === reportedMatchPoints) + 1,
        tied: sharing.length > 1,
        matchPoints: reportedMatchPoints,
        percent: winnerMatchPoints > 0 ? round((matchPoints / winnerMatchPoints) * 100, 2) : 0,
        stages: stageFigures.map(
          ({ stage, result, hitFactor, ofBest, stagePoints, stageWinner }): StageFigures => ({
            stage: stage.number,
            unshot: result.points === 0 && result.time === 0,
            points: result.points,
            time: result.time,
            hitFactor: round(hitFactor, 4),
            stagePoints: round(stagePoints, 4),
            stagePercent: round(ofBest * 100, 2),
            stageWinner,
          }),
        ),
      };
    },
  );
  return {
    division,
    stages: stages.map((stage, stageIndex) => ({
      stage: stage.number,
      // Only the one edited Competitor's Hit Factors move, so an unchanged best is the very
      // same number: exact comparison is safe.
      bestHitFactorChanged: best[stageIndex] !== officialBestHitFactors[stageIndex],
    })),
    ranking,
  };
}

/** Points ÷ Time; an unshot Stage (0 points in 0.00 s) has a Hit Factor of 0. */
function hitFactor({ points, time }: { points: number; time: number }): number {
  return time > 0 ? points / time : 0;
}

/** Half away from zero, immune to binary noise such as 1.005 × 100 = 100.49999…. */
function round(value: number, decimals: number): number {
  const scaled = Number((value * 10 ** decimals).toPrecision(12));
  return Math.round(scaled) / 10 ** decimals;
}
