// Comstock scoring of Official Results, Division by Division.
// Figures are kept at full precision and rounded only when reported, as WinMSS does: Match
// Points are the sum of unrounded Stage Points (ADR 0003).
import type {
  Competitor,
  DivisionCode,
  DivisionRanking,
  OfficialResults,
  RankedCompetitor,
  ScenarioResults,
  Stage,
  StageFigures,
} from './model';

export function rankDivisions(official: OfficialResults): ScenarioResults {
  const divisions = new Map<DivisionCode, Competitor[]>();
  for (const competitor of official.competitors) {
    divisions.set(competitor.division, [...(divisions.get(competitor.division) ?? []), competitor]);
  }
  return {
    divisions: [...divisions].map(([division, competitors]) =>
      rankDivision(division, competitors, official.stages),
    ),
  };
}

function rankDivision(
  division: DivisionCode,
  competitors: Competitor[],
  stages: Stage[],
): DivisionRanking {
  const hitFactors = competitors.map(({ stageResults }) => stageResults.map(hitFactor));
  const bestHitFactors = stages.map((_, stageIndex) =>
    Math.max(0, ...hitFactors.map((row) => row[stageIndex]!)),
  );

  const scored = competitors.map((competitor, index) => {
    const stageFigures = stages.map((stage, stageIndex) => {
      const own = hitFactors[index]![stageIndex]!;
      const best = bestHitFactors[stageIndex]!;
      const ofBest = best > 0 ? own / best : 0;
      return {
        stage,
        result: competitor.stageResults[stageIndex]!,
        hitFactor: own,
        ofBest,
        stagePoints: ofBest * stage.value,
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
          ({ stage, result, hitFactor, ofBest, stagePoints }): StageFigures => ({
            stage: stage.number,
            unshot: result.points === 0 && result.time === 0,
            points: result.points,
            time: result.time,
            hitFactor: round(hitFactor, 4),
            stagePoints: round(stagePoints, 4),
            stagePercent: round(ofBest * 100, 2),
          }),
        ),
      };
    },
  );
  return { division, ranking };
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
