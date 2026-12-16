import { describe, expect, it } from 'vitest';
import { readFixture } from './fixtures.ts';
import { sampleMatches, type FixtureKind } from './manifest.ts';
import { realNamePattern } from './realNamePattern.ts';

const fixtures = sampleMatches.flatMap(({ slug, sources }) =>
  (Object.keys(sources) as FixtureKind[]).map((kind) => ({ slug, kind })),
);

describe('real-name pattern', () => {
  it.each([
    'ROSSI, MARIO',
    "D'ANGELO, M.",
    'Della Valle, Anna Maria',
    'NICOLÒ, ÉMILE',
    '296 ROSSI, MARIO',
  ])('spots %s', (text) => expect(realNamePattern.test(text)).toBe(true));

  it.each([
    'COMPETITOR 100',
    '296 COMPETITOR 296',
    'CATEGORY: SS',
    '3^ PROVA WINTER CHAMPIONSHIP - MA3',
    '20,06',
    'Page: 1',
  ])('leaves %s alone', (text) => expect(realNamePattern.test(text)).toBe(false));
});

describe('committed fixtures', () => {
  it.each(fixtures)('$slug/$kind holds no real Competitor name', ({ slug, kind }) => {
    const pieces = readFixture(slug, kind);

    expect(pieces.length).toBeGreaterThan(0);
    expect(pieces.filter((piece) => realNamePattern.test(piece.text))).toEqual([]);
  });
});
