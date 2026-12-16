import { readFileSync } from 'node:fs';
import type { TextPiece } from '../src/pdf/pdfText.ts';
import type { FixtureKind } from './manifest.ts';

/** On disk a piece is a [page, x, y, text] tuple, one per line, to keep fixtures small. */
type StoredPiece = [page: number, x: number, y: number, text: string];

export function fixturePath(slug: string, kind: FixtureKind): URL {
  return new URL(`./${slug}/${kind}.json`, import.meta.url);
}

export function readFixture(slug: string, kind: FixtureKind): TextPiece[] {
  const stored = JSON.parse(readFileSync(fixturePath(slug, kind), 'utf8')) as StoredPiece[];
  return stored.map(([page, x, y, text]) => ({ page, x, y, text }));
}

export function formatFixture(pieces: TextPiece[]): string {
  const lines = pieces.map(({ page, x, y, text }) => JSON.stringify([page, x, y, text]));
  return `[\n${lines.join(',\n')}\n]\n`;
}
