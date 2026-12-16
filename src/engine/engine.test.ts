import { describe, expect, it } from 'vitest';
import { readFixture } from '../../fixtures/fixtures';
import { readOverallFigures, readStageFigures } from '../../fixtures/officialFigures';
import { syntheticVerify, type SyntheticStageRow } from '../../fixtures/syntheticVerify';
import {
  compute,
  emptyScenario,
  importMatch,
  type OfficialResults,
  type Scenario,
  type ScenarioResults,
} from './index';

const winter = 'winter-championship-ma3-3';

function importOrFail(pieces: Parameters<typeof importMatch>[0]): OfficialResults {
  const imported = importMatch(pieces);
  if (!imported.ok) throw new Error(`Import rejected: ${imported.rejection.reason}`);
  return imported.officialResults;
}

function rankingEntry(results: ScenarioResults, competitorNumber: number) {
  for (const { division, ranking } of results.divisions) {
    const entry = ranking.find((candidate) => candidate.competitorNumber === competitorNumber);
    if (entry) return { division, ...entry };
  }
  throw new Error(`Competitor ${competitorNumber} is in no ranking`);
}

/**
 * A 4-decimal figure as WinMSS prints it. Its own arithmetic carries a little noise: a few
 * Hit Factors, about 5% of Stage Points, and the Match Points summed from them, end one off
 * in the 4th decimal (ADR 0003). Percentages carry no such noise.
 */
function expectWinMssFigure(actual: number | undefined, official: number) {
  expect(actual).toBeDefined();
  expect(Math.abs(actual! - official)).toBeLessThanOrEqual(0.0001 + 1e-9);
}

describe('import of a VERIFY score sheet', () => {
  const official = importOrFail(readFixture(winter, 'verify'));

  it('reads the Match name and every Competitor', () => {
    expect(official.matchName).toBe('3^ PROVA WINTER CHAMPIONSHIP - MA3');
    expect(official.competitors).toHaveLength(203);
  });

  it('derives each Stage Value as 5 × Scoring Hits', () => {
    expect(official.stages.map(({ value }) => value)).toEqual([60, 120, 120, 60, 120, 160]);
  });

  it('reads a Competitor header and their Stage rows by column', () => {
    const competitor = official.competitors.find(({ number }) => number === 100);

    expect(competitor).toMatchObject({
      number: 100,
      name: 'COMPETITOR 100',
      division: 'P',
      class: 'D',
      powerFactor: 'Minor',
      category: 'S',
    });
    expect(competitor?.stageResults[0]).toEqual({
      hitBreakdown: { a: 7, c: 3, d: 2, miss: 0, noShoot: 0, procedural: 0 },
      specialPenaltyPercent: 0,
      points: 46,
      time: 20.06,
    });
    expect(competitor?.stageResults[1]).toMatchObject({ points: 0, time: 0 });
  });

  it('reads Class G as GM, and an empty Class or Category as none', () => {
    const classes = new Set(official.competitors.map((competitor) => competitor.class));
    const noCategory = official.competitors.filter(({ category }) => category === null);

    expect(classes).toContain('GM');
    expect(classes).not.toContain('G');
    expect(noCategory).toHaveLength(57);
  });

  it('rejects a PDF that is not a VERIFY score sheet', () => {
    const imported = importMatch(readFixture('steel-challenge', 'verify'));

    expect(imported.ok).toBe(false);
  });
});

describe('compute with an empty Scenario reproduces the Official Results', () => {
  const official = importOrFail(readFixture(winter, 'verify'));
  const results = compute(official, emptyScenario);

  it.each(readStageFigures(winter))(
    '$division Stage $stage, Competitor $competitorNumber',
    ({ division, stage, competitorNumber, points, time, hitFactor, stagePoints, stagePercent }) => {
      const entry = rankingEntry(results, competitorNumber);
      const figures = entry.stages[stage - 1];

      expect(entry.division).toBe(division);
      expect(figures).toMatchObject({ stage, unshot: false, points, time, stagePercent });
      expectWinMssFigure(figures?.hitFactor, hitFactor);
      expectWinMssFigure(figures?.stagePoints, stagePoints);
    },
  );

  const overall = readOverallFigures(winter);

  it.each(overall)(
    '$division position $position: $name',
    ({ division, percent, matchPoints, name }) => {
      // OVERALL prints no competitor numbers: match by name, as VERIFY spells it.
      const competitor = official.competitors.find((candidate) => candidate.name === name);
      const entry = rankingEntry(results, competitor!.number);

      expect(entry).toMatchObject({ division, percent });
      expectWinMssFigure(entry.matchPoints, matchPoints);
      // WinMSS lists tied Competitors one after the other; we give them the first one's position.
      const tiedWith = overall.filter(
        (other) => other.division === division && other.matchPoints === matchPoints,
      );
      expect(entry.tied).toBe(tiedWith.length > 1);
      expect(entry.position).toBe(Math.min(...tiedWith.map((other) => other.position)));
    },
  );

  it('ranks a Competitor who shot only some Stages', () => {
    const entry = rankingEntry(results, 100);

    expect(entry).toMatchObject({
      division: 'P',
      position: 66,
      percent: 4.44,
      matchPoints: 27.1853,
    });
    expect(entry.stages.slice(1)).toEqual(
      [2, 3, 4, 5, 6].map((stage) => ({
        stage,
        unshot: true,
        points: 0,
        time: 0,
        hitFactor: 0,
        stagePoints: 0,
        stagePercent: 0,
        stageWinner: false,
      })),
    );
  });
});

const unshot: SyntheticStageRow = { a: 0, c: 0, d: 0, miss: 0, points: 0, time: 0 };

/** A row on a 12-Scoring-Hit Stage (Stage Value 60), with only A hits and Misses. */
const row = (points: number, time: number): SyntheticStageRow => ({
  a: points / 5,
  c: 0,
  d: 0,
  miss: 12 - points / 5,
  points,
  time,
});

describe('positions', () => {
  it('gives tied Match Points a shared position and skips the next one', () => {
    const official = importOrFail(
      syntheticVerify('TIE MATCH', [
        { number: 1, stages: [row(60, 10)] },
        { number: 2, stages: [row(50, 10)] },
        { number: 3, stages: [row(50, 10)] },
        { number: 4, stages: [row(40, 10)] },
      ]),
    );

    const ranking = compute(official, emptyScenario).divisions[0]!.ranking;

    expect(
      ranking.map(({ competitorNumber, position, tied }) => [competitorNumber, position, tied]),
    ).toEqual([
      [1, 1, false],
      [2, 2, true],
      [3, 2, true],
      [4, 4, false],
    ]);
  });

  it('gives an unshot Stage a Hit Factor of 0 and ranks a Competitor who shot nothing last', () => {
    const official = importOrFail(
      syntheticVerify('UNSHOT MATCH', [
        { number: 1, stages: [row(60, 10), row(60, 12)] },
        { number: 2, stages: [unshot, unshot] },
      ]),
    );

    const [first, second] = compute(official, emptyScenario).divisions[0]!.ranking;

    expect(first).toMatchObject({
      competitorNumber: 1,
      position: 1,
      matchPoints: 120,
      percent: 100,
    });
    expect(second).toMatchObject({ competitorNumber: 2, position: 2, matchPoints: 0, percent: 0 });
    expect(second?.stages.map(({ unshot, hitFactor }) => [unshot, hitFactor])).toEqual([
      [true, 0],
      [true, 0],
    ]);
  });
});

describe('a Scenario that changes a Time', () => {
  // Stage Value 60. On Stage 1, Competitor 1 wins with a Hit Factor of 6.
  const official = importOrFail(
    syntheticVerify('TIME MATCH', [
      { number: 1, stages: [row(60, 10), row(60, 10)] },
      { number: 2, stages: [row(50, 10), row(60, 10)] },
      { number: 3, stages: [row(40, 10), row(60, 10)] },
    ]),
  );

  const stageOne = (results: ScenarioResults, competitorNumber: number) =>
    rankingEntry(results, competitorNumber).stages[0];

  it('makes the chosen Competitor 100% when faster than the Stage winner, and the former winner drops', () => {
    const results = compute(official, { competitorNumber: 2, stageChanges: { 1: { time: 5 } } });

    // Competitor 2: 50 / 5 = 10, the new best. Competitor 1: 6 / 10 × 60 = 36.
    expect(stageOne(results, 2)).toMatchObject({
      time: 5,
      hitFactor: 10,
      stagePoints: 60,
      stagePercent: 100,
    });
    expect(stageOne(results, 1)).toMatchObject({ hitFactor: 6, stagePoints: 36, stagePercent: 60 });
    expect(stageOne(results, 3)).toMatchObject({ stagePoints: 24, stagePercent: 40 });
    expect(rankingEntry(results, 2)).toMatchObject({ position: 1, matchPoints: 120, percent: 100 });
  });

  it('rescales every other Competitor upwards when the Stage winner slows down', () => {
    const results = compute(official, { competitorNumber: 1, stageChanges: { 1: { time: 20 } } });

    // Competitor 1: 60 / 20 = 3. Competitor 2's Hit Factor of 5 is now the best.
    expect(stageOne(results, 2)).toMatchObject({ stagePoints: 60, stagePercent: 100 });
    expect(stageOne(results, 3)).toMatchObject({ stagePoints: 48, stagePercent: 80 });
    expect(stageOne(results, 1)).toMatchObject({ hitFactor: 3, stagePoints: 36, stagePercent: 60 });
  });

  it('marks a Stage only when its best Hit Factor changed', () => {
    const changed = (scenario: Scenario) =>
      compute(official, scenario).divisions[0]!.stages.map(({ stage, bestHitFactorChanged }) => [
        stage,
        bestHitFactorChanged,
      ]);

    expect(changed(emptyScenario)).toEqual([
      [1, false],
      [2, false],
    ]);
    // A new Stage winner, then the winner slowing down.
    expect(changed({ competitorNumber: 2, stageChanges: { 1: { time: 5 } } })).toEqual([
      [1, true],
      [2, false],
    ]);
    expect(changed({ competitorNumber: 1, stageChanges: { 1: { time: 20 } } })).toEqual([
      [1, true],
      [2, false],
    ]);
    // Slower, but not the winner; and one of three tied winners slowing down.
    expect(changed({ competitorNumber: 3, stageChanges: { 1: { time: 20 } } })).toEqual([
      [1, false],
      [2, false],
    ]);
    expect(changed({ competitorNumber: 1, stageChanges: { 2: { time: 20 } } })).toEqual([
      [1, false],
      [2, false],
    ]);
  });

  it('marks who wins each Stage, ties included', () => {
    const winners = (results: ScenarioResults) =>
      [1, 2, 3].map((number) => rankingEntry(results, number).stages.map((s) => s.stageWinner));

    expect(winners(compute(official, emptyScenario))).toEqual([
      [true, true],
      [false, true],
      [false, true],
    ]);
    expect(
      winners(compute(official, { competitorNumber: 2, stageChanges: { 1: { time: 5 } } })),
    ).toEqual([
      [false, true],
      [true, true],
      [false, true],
    ]);
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY, 10.005])(
    'rejects a Time of %s: a Time is positive, with two decimals',
    (time) => {
      expect(() =>
        compute(official, { competitorNumber: 2, stageChanges: { 1: { time } } }),
      ).toThrow(RangeError);
    },
  );

  it('accepts a Time with two decimals', () => {
    const results = compute(official, { competitorNumber: 2, stageChanges: { 1: { time: 8.33 } } });

    expect(stageOne(results, 2)).toMatchObject({ time: 8.33, hitFactor: 6.0024 });
  });

  it('rejects changes for a Competitor or a Stage the Match does not have', () => {
    expect(() =>
      compute(official, { competitorNumber: 9, stageChanges: { 1: { time: 5 } } }),
    ).toThrow(RangeError);
    expect(() =>
      compute(official, { competitorNumber: 2, stageChanges: { 3: { time: 5 } } }),
    ).toThrow(RangeError);
  });
});

describe('a Scenario without changes', () => {
  const official = importOrFail(readFixture(winter, 'verify'));
  // The empty Scenario reproduces the Official Results (see the regression tests above).
  const officialResults = compute(official, emptyScenario);

  it('gives Scenario Results identical to the Official Results', () => {
    expect(compute(official, { competitorNumber: 100, stageChanges: {} })).toEqual(officialResults);
  });

  it('gives them back when a change restores the official Time', () => {
    expect(
      compute(official, { competitorNumber: 100, stageChanges: { 1: { time: 20.06 } } }),
    ).toEqual(officialResults);
  });
});
